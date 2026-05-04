package com.zosh.request;

import lombok.Data;

@Data
public class UpdateUserProfileRequest {
    private String fullName;
    private String phone;
    private String bio;
    private String profileImageUrl;
    private String address;
    private String city;
    private String postalCode;
}