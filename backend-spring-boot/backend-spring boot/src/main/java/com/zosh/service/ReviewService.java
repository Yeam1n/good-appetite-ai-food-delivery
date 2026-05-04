package com.zosh.service;

import java.util.List;

import com.zosh.model.Review;
import com.zosh.request.CreateReviewRequest;

public interface ReviewService {

    Review createReview(CreateReviewRequest req, String jwt) throws Exception;

    List<Review> getRestaurantReviews(Long restaurantId) throws Exception;

    List<Review> getFoodReviews(Long foodId) throws Exception;
}