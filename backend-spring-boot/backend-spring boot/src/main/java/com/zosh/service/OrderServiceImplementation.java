package com.zosh.service;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import com.razorpay.RazorpayException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.stripe.exception.StripeException;
import com.zosh.Exception.CartException;
import com.zosh.Exception.OrderException;
import com.zosh.Exception.RestaurantException;
import com.zosh.Exception.UserException;
import com.zosh.model.Address;
import com.zosh.model.Cart;
import com.zosh.model.CartItem;
import com.zosh.model.Order;
import com.zosh.model.OrderItem;
import com.zosh.model.Payment;
import com.zosh.model.PaymentResponse;
import com.zosh.model.Restaurant;
import com.zosh.model.User;
import com.zosh.repository.AddressRepository;
import com.zosh.repository.OrderItemRepository;
import com.zosh.repository.OrderRepository;
import com.zosh.repository.PaymentRepository;
import com.zosh.repository.RestaurantRepository;
import com.zosh.repository.UserRepository;
import com.zosh.request.CreateOrderRequest;

@Service
public class OrderServiceImplementation implements OrderService {

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private CartSerive cartService;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private PaymentService paymentSerive;

    @Autowired
    private NotificationService notificationService;

    @Override
    public PaymentResponse createOrder(CreateOrderRequest order, User user)
            throws UserException, RestaurantException, CartException, StripeException, RazorpayException {

        Address shippAddress = order.getDeliveryAddress();
        Address savedAddress = addressRepository.save(shippAddress);

        if (!user.getAddresses().contains(savedAddress)) {
            user.getAddresses().add(savedAddress);
        }

        userRepository.save(user);

        Optional<Restaurant> restaurant = restaurantRepository.findById(order.getRestaurantId());
        if (restaurant.isEmpty()) {
            throw new RestaurantException("Restaurant not found with id " + order.getRestaurantId());
        }

        Cart cart = cartService.findCartByUserId(user.getId());

        if (cart.getItems() == null || cart.getItems().isEmpty()) {
            throw new CartException("Cart is empty");
        }

        Order createdOrder = new Order();
        createdOrder.setCustomer(user);
        createdOrder.setDeliveryAddress(savedAddress);
        createdOrder.setCreatedAt(new Date());
        createdOrder.setOrderStatus("PENDING");
        createdOrder.setRestaurant(restaurant.get());

        createdOrder.setPaymentMethod(order.getPaymentMethod());
        createdOrder.setTransactionId(order.getTransactionId());
        createdOrder.setPaymentStatus(order.getPaymentStatus());

        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cart.getItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setFood(cartItem.getFood());
            orderItem.setIngredients(cartItem.getIngredients());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setTotalPrice(cartItem.getFood().getPrice() * cartItem.getQuantity());

            OrderItem savedOrderItem = orderItemRepository.save(orderItem);
            orderItems.add(savedOrderItem);
        }

        Double totalPrice = cartService.calculateCartTotals(cart);

        createdOrder.setTotalAmount(totalPrice.longValue());
        createdOrder.setItems(orderItems);
        createdOrder.setTotalItem(orderItems.size());
        createdOrder.setTotalPrice(totalPrice.intValue());

        Order savedOrder = orderRepository.save(createdOrder);

        Payment payment = new Payment();
        payment.setCreatedAt(new Date());
        payment.setPaymentMethod(order.getPaymentMethod());
        payment.setPaymentStatus(order.getPaymentStatus());
        payment.setTransactionId(order.getTransactionId());
        payment.setTotalAmount(savedOrder.getTotalAmount());
        payment.setOrder(savedOrder);

        Payment savedPayment = paymentRepository.save(payment);

        savedOrder.setPayment(savedPayment);
        orderRepository.save(savedOrder);

        restaurant.get().getOrders().add(savedOrder);
        restaurantRepository.save(restaurant.get());

        cartService.clearCart(user.getId());

        // ORDER CREATE হওয়ার সাথে সাথে customer notification
        notificationService.sendOrderStatusNotification(savedOrder);

        PaymentResponse response = new PaymentResponse();

        String paymentMethod = order.getPaymentMethod() != null
                ? order.getPaymentMethod().toUpperCase()
                : "COD";

        if (paymentMethod.equals("COD")) {
            response.setMessage("Order placed successfully with Cash on Delivery");
            response.setPayment_url(null);
        } else if (paymentMethod.equals("BKASH")) {
            response.setMessage("Order placed successfully with bKash");
            response.setPayment_url(null);
        } else if (paymentMethod.equals("NAGAD")) {
            response.setMessage("Order placed successfully with Nagad");
            response.setPayment_url(null);
        } else if (paymentMethod.equals("RAZORPAY")) {
            response = paymentSerive.createRazorpayPaymentLink(savedOrder.getId());
        } else if (paymentMethod.equals("STRIPE")) {
            response = paymentSerive.generatePaymentLink(savedOrder.getId());
        } else {
            response.setMessage("Order placed successfully");
            response.setPayment_url(null);
        }

        return response;
    }

    @Override
    public void cancelOrder(Long orderId) throws OrderException {
        Order order = findOrderById(orderId);

        if (order == null) {
            throw new OrderException("Order not found with the id " + orderId);
        }

        orderRepository.deleteById(orderId);
    }

    @Override
    public Order findOrderById(Long orderId) throws OrderException {
        Optional<Order> order = orderRepository.findById(orderId);

        if (order.isPresent()) {
            return order.get();
        }

        throw new OrderException("Order not found with the id " + orderId);
    }

    @Override
    public List<Order> getUserOrders(Long userId) throws OrderException {
        return orderRepository.findAllUserOrders(userId);
    }

    @Override
    public List<Order> getOrdersOfRestaurant(Long restaurantId, String orderStatus)
            throws OrderException, RestaurantException {

        List<Order> orders = orderRepository.findOrdersByRestaurantId(restaurantId);

        if (orderStatus != null && !orderStatus.isEmpty()) {
            orders = orders.stream()
                    .filter(orderData -> orderData.getOrderStatus().equalsIgnoreCase(orderStatus))
                    .collect(Collectors.toList());
        }

        return orders;
    }

    @Override
    public Order updateOrder(Long orderId, String orderStatus) throws OrderException {
        Order order = findOrderById(orderId);

        if (orderStatus == null || orderStatus.isBlank()) {
            throw new OrderException("Please Select A Valid Order Status");
        }

        String normalizedStatus = orderStatus.trim().toUpperCase();

        if (normalizedStatus.equals("PENDING")
                || normalizedStatus.equals("ACCEPTED")
                || normalizedStatus.equals("HOLD")
                || normalizedStatus.equals("OUT_FOR_DELIVERY")
                || normalizedStatus.equals("DELIVERED")
                || normalizedStatus.equals("COMPLETED")
                || normalizedStatus.equals("CANCELLED")) {

            order.setOrderStatus(normalizedStatus);
            notificationService.sendOrderStatusNotification(order);
            return orderRepository.save(order);
        } else {
            throw new OrderException("Please Select A Valid Order Status");
        }
    }
}