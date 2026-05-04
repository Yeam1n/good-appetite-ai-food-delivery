package com.zosh.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.UserException;
import com.zosh.model.User;
import com.zosh.request.UpdateUserProfileRequest;
import com.zosh.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

	private final UserService userService;

	public UserController(UserService userService) {
		this.userService = userService;
	}

	@GetMapping("/profile")
	public ResponseEntity<User> getUserProfileHandler(
			@RequestHeader("Authorization") String jwt
	) throws UserException {

		User user = userService.findUserProfileByJwt(jwt);
		user.setPassword(null);

		return new ResponseEntity<>(user, HttpStatus.OK);
	}

	@PutMapping("/profile")
	public ResponseEntity<User> updateUserProfileHandler(
			@RequestHeader("Authorization") String jwt,
			@RequestBody UpdateUserProfileRequest request
	) throws UserException {

		User updatedUser = userService.updateUserProfile(jwt, request);
		updatedUser.setPassword(null);

		return new ResponseEntity<>(updatedUser, HttpStatus.OK);
	}
}