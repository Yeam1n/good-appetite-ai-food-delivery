package com.zosh.controller;

import com.zosh.domain.USER_ROLE;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.zosh.Exception.UserException;
import com.zosh.config.JwtProvider;
import com.zosh.model.Cart;
import com.zosh.model.User;
import com.zosh.repository.CartRepository;
import com.zosh.repository.UserRepository;
import com.zosh.request.LoginRequest;
import com.zosh.request.ResetPasswordRequest;
import com.zosh.response.ApiResponse;
import com.zosh.response.AuthResponse;
import com.zosh.service.CustomeUserServiceImplementation;
import com.zosh.service.EmailVerificationService;
import com.zosh.service.UserService;

import jakarta.validation.Valid;

import java.util.Collection;
import java.util.Optional;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Pattern STRONG_PASSWORD_PATTERN =
            Pattern.compile("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z\\d]).{8,}$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;
    private final CustomeUserServiceImplementation customUserDetails;
    private final CartRepository cartRepository;
    private final UserService userService;
    private final EmailVerificationService emailVerificationService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtProvider jwtProvider,
            CustomeUserServiceImplementation customUserDetails,
            CartRepository cartRepository,
            UserService userService,
            EmailVerificationService emailVerificationService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtProvider = jwtProvider;
        this.customUserDetails = customUserDetails;
        this.cartRepository = cartRepository;
        this.userService = userService;
        this.emailVerificationService = emailVerificationService;
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> createUserHandler(@Valid @RequestBody User user) throws Exception {

        String email = user.getEmail();
        String password = user.getPassword();
        String fullName = user.getFullName();
        USER_ROLE role = user.getRole();

        if (email == null || email.trim().isEmpty()) {
            throw new UserException("Email is required");
        }

        if (fullName == null || fullName.trim().isEmpty()) {
            throw new UserException("Full name is required");
        }

        validatePasswordStrength(password);

        Optional<User> isEmailExist = userRepository.findByEmail(email.trim().toLowerCase());

        if (isEmailExist.isPresent()) {
            throw new UserException("Email is already used with another account");
        }

        if (role == null) {
            role = USER_ROLE.ROLE_CUSTOMER;
        }

        if (role == USER_ROLE.ROLE_SUPER_ADMIN || role == USER_ROLE.ROLE_ADMIN) {
            throw new UserException("You are not allowed to register with this role");
        }

        User createdUser = new User();
        createdUser.setEmail(email.trim().toLowerCase());
        createdUser.setFullName(fullName.trim());
        createdUser.setPassword(passwordEncoder.encode(password));
        createdUser.setRole(role);
        createdUser.setPhone(user.getPhone());

        createdUser.setEnabled(false);
        createdUser.setEmailVerified(false);

        User savedUser = userRepository.save(createdUser);

        Cart cart = new Cart();
        cart.setCustomer(savedUser);
        cartRepository.save(cart);

        emailVerificationService.sendVerificationCode(savedUser.getEmail());

        AuthResponse authResponse = new AuthResponse();
        authResponse.setJwt(null);
        authResponse.setMessage("Register success. Verification code sent to your email.");
        authResponse.setRole(savedUser.getRole());

        return new ResponseEntity<>(authResponse, HttpStatus.OK);
    }

    @PostMapping("/verify-email")
    public ResponseEntity<AuthResponse> verifyEmail(
            @RequestParam("email") String email,
            @RequestParam("code") String code) throws Exception {

        emailVerificationService.verifyCode(email, code);

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UserException("User not found"));

        UserDetails userDetails = customUserDetails.loadUserByUsername(user.getEmail());

        Authentication authentication = new UsernamePasswordAuthenticationToken(
                userDetails,
                null,
                userDetails.getAuthorities()
        );

        String token = jwtProvider.generateToken(authentication);

        AuthResponse res = new AuthResponse();
        res.setMessage("Email verified successfully.");
        res.setJwt(token);
        res.setRole(user.getRole());

        return ResponseEntity.ok(res);
    }

    @PostMapping("/signin")
    public ResponseEntity<AuthResponse> signin(@RequestBody LoginRequest loginRequest) throws UserException {

        String username = loginRequest.getEmail();
        String password = loginRequest.getPassword();

        User user = userRepository.findByEmail(username.trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid username or password"));

        if (!user.isEmailVerified() || !user.isEnabled()) {
            throw new BadCredentialsException("Please verify your email first");
        }

        Authentication authentication = authenticate(username.trim().toLowerCase(), password);

        String token = jwtProvider.generateToken(authentication);

        AuthResponse authResponse = new AuthResponse();
        authResponse.setMessage("Login Success");
        authResponse.setJwt(token);

        Collection<? extends GrantedAuthority> authorities = authentication.getAuthorities();
        String roleName = authorities.isEmpty() ? null : authorities.iterator().next().getAuthority();

        if (roleName != null) {
            authResponse.setRole(USER_ROLE.valueOf(roleName));
        }

        return new ResponseEntity<>(authResponse, HttpStatus.OK);
    }

    private Authentication authenticate(String username, String password) {
        UserDetails userDetails = customUserDetails.loadUserByUsername(username);

        if (userDetails == null) {
            throw new BadCredentialsException("Invalid username or password");
        }

        if (!passwordEncoder.matches(password, userDetails.getPassword())) {
            throw new BadCredentialsException("Invalid username or password");
        }

        return new UsernamePasswordAuthenticationToken(
                userDetails,
                null,
                userDetails.getAuthorities()
        );
    }

    @PostMapping("/reset-password-request")
    public ResponseEntity<ApiResponse> resetPasswordRequest(@RequestParam("email") String email) throws UserException {
        userService.sendResetPasswordCode(email);

        ApiResponse res = new ApiResponse();
        res.setMessage("Password reset verification code sent successfully.");
        res.setStatus(true);

        return ResponseEntity.ok(res);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse> resetPassword(@RequestBody ResetPasswordRequest req) throws UserException {

        validatePasswordStrength(req.getPassword());

        userService.resetPassword(
                req.getEmail(),
                req.getCode(),
                req.getPassword()
        );

        ApiResponse res = new ApiResponse();
        res.setMessage("Password updated successfully.");
        res.setStatus(true);

        return ResponseEntity.ok(res);
    }

    private void validatePasswordStrength(String password) throws UserException {
        if (password == null || !STRONG_PASSWORD_PATTERN.matcher(password).matches()) {
            throw new UserException(
                    "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
            );
        }
    }
}