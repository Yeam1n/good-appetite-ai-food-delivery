package com.zosh.request;

import lombok.Data;

@Data
public class CreateOrderMessageRequest {
    private Long orderId;
    private String message;
}