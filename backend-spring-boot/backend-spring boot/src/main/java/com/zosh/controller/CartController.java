package com.zosh.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.CartException;
import com.zosh.Exception.CartItemException;
import com.zosh.Exception.FoodException;
import com.zosh.Exception.UserException;
import com.zosh.model.Cart;
import com.zosh.model.CartItem;
import com.zosh.model.User;
import com.zosh.request.AddCartItemRequest;
import com.zosh.request.UpdateCartItemRequest;
import com.zosh.service.CartSerive;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    @Autowired
    private CartSerive cartService;

    @Autowired
    private UserService userService;

    private User getAuthenticatedUser(String jwt) throws UserException {
        return userService.findUserProfileByJwt(jwt);
    }

    @PostMapping("/items")
    public ResponseEntity<Map<String, Object>> addItemToCart(
            @RequestBody AddCartItemRequest req,
            @RequestHeader("Authorization") String jwt)
            throws UserException, FoodException, CartException, CartItemException {

        CartItem cartItem = cartService.addItemToCart(req, jwt);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Item added to cart successfully");
        response.put("cartItemId", cartItem.getId());
        response.put("quantity", cartItem.getQuantity());
        response.put("totalPrice", cartItem.getTotalPrice());

        if (cartItem.getFood() != null) {
            response.put("foodId", cartItem.getFood().getId());
            response.put("foodName", cartItem.getFood().getName());
        }

        return ResponseEntity.ok(response);
    }

    @PutMapping("/items/quantity")
    public ResponseEntity<CartItem> updateCartItemQuantity(
            @RequestBody UpdateCartItemRequest req,
            @RequestHeader("Authorization") String jwt)
            throws CartItemException, CartException {

        if (req.getCartItemId() == null) {
            throw new CartItemException("Cart item id is required");
        }

        if (req.getQuantity() == null) {
            throw new CartItemException("Quantity is required");
        }

        CartItem cartItem = cartService.updateCartItemQuantity(
                req.getCartItemId(),
                req.getQuantity()
        );

        return ResponseEntity.ok(cartItem);
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<Cart> removeItemFromCart(
            @PathVariable Long id,
            @RequestHeader("Authorization") String jwt)
            throws UserException, CartException, CartItemException {

        Cart cart = cartService.removeItemFromCart(id, jwt);
        return ResponseEntity.ok(cart);
    }

    @GetMapping
    public ResponseEntity<Cart> findUserCart(
            @RequestHeader("Authorization") String jwt)
            throws UserException, CartException {

        User user = getAuthenticatedUser(jwt);
        Cart cart = cartService.findCartByUserId(user.getId());
        return ResponseEntity.ok(cart);
    }

    @GetMapping("/total")
    public ResponseEntity<Double> calculateCartTotals(
            @RequestHeader("Authorization") String jwt)
            throws UserException, CartException {

        User user = getAuthenticatedUser(jwt);
        Cart cart = cartService.findCartByUserId(user.getId());
        Double total = cartService.calculateCartTotals(cart);
        return ResponseEntity.ok(total);
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getCartSummary(
            @RequestHeader("Authorization") String jwt)
            throws UserException, CartException {

        User user = getAuthenticatedUser(jwt);
        Cart cart = cartService.findCartByUserId(user.getId());

        Double total = cartService.calculateCartTotals(cart);
        Integer totalItems = cartService.getCartItemsCount(user.getId());
        Integer totalUniqueItems = cartService.getCartUniqueItemsCount(user.getId());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("cartId", cart.getId());
        response.put("userId", user.getId());
        response.put("totalItems", totalItems);
        response.put("totalUniqueItems", totalUniqueItems);
        response.put("grandTotal", total);
        response.put("items", cart.getItems());

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Cart> clearCart(
            @RequestHeader("Authorization") String jwt)
            throws UserException, CartException {

        User user = getAuthenticatedUser(jwt);
        Cart cart = cartService.clearCart(user.getId());
        return ResponseEntity.ok(cart);
    }
}