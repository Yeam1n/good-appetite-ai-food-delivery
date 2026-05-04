package com.zosh.config;

import java.util.Optional;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.zosh.domain.USER_ROLE;
import com.zosh.model.User;
import com.zosh.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initSuperAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {

            String email = "superadmin@zosh.com";

            Optional<User> existingUser = userRepository.findByEmail(email);

            if (existingUser.isEmpty()) {

                User superAdmin = new User();
                superAdmin.setFullName("Super Admin");
                superAdmin.setEmail(email);
                superAdmin.setPassword(passwordEncoder.encode("Admin@123"));
                superAdmin.setRole(USER_ROLE.ROLE_SUPER_ADMIN);
                superAdmin.setStatus("ACTIVE");
                superAdmin.setEnabled(true);
                superAdmin.setEmailVerified(true);

                userRepository.save(superAdmin);

                System.out.println("Super Admin created successfully");
                System.out.println("Email: superadmin@zosh.com");
                System.out.println("Password: Admin@123");

            } else {
                System.out.println("Super Admin already exists");
            }
        };
    }
}