package com.zosh.service;

import java.util.Date;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.zosh.model.Food;
import com.zosh.model.Restaurant;
import com.zosh.model.Review;
import com.zosh.model.User;
import com.zosh.repository.FoodRepository;
import com.zosh.repository.RestaurantRepository;
import com.zosh.repository.ReviewRepository;
import com.zosh.request.CreateReviewRequest;

@Service
public class ReviewServiceImplementation implements ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private FoodRepository foodRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private NotificationService notificationService;

    @Override
    public Review createReview(CreateReviewRequest req, String jwt) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);

        Optional<Restaurant> restaurantOptional = restaurantRepository.findById(req.getRestaurantId());
        if (restaurantOptional.isEmpty()) {
            throw new Exception("Restaurant not found");
        }

        Optional<Food> foodOptional = foodRepository.findById(req.getFoodId());
        if (foodOptional.isEmpty()) {
            throw new Exception("Food not found");
        }

        Review review = new Review();
        review.setCustomer(user);
        review.setRestaurant(restaurantOptional.get());
        review.setFood(foodOptional.get());
        review.setRating(req.getRating());
        review.setComment(req.getComment());
        review.setCreatedAt(new Date());

        Review savedReview = reviewRepository.save(review);

        notificationService.sendReviewNotification(
                user,
                restaurantOptional.get(),
                "Thanks for your review on " + restaurantOptional.get().getName() + ". Rating: " + req.getRating()
        );

        return savedReview;
    }

    @Override
    public List<Review> getRestaurantReviews(Long restaurantId) throws Exception {
        return reviewRepository.findByRestaurantIdOrderByCreatedAtDesc(restaurantId);
    }

    @Override
    public List<Review> getFoodReviews(Long foodId) throws Exception {
        return reviewRepository.findByFoodIdOrderByCreatedAtDesc(foodId);
    }
}