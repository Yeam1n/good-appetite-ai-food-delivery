package com.zosh.model;

import java.util.Date;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class OrderMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Order order;

    @ManyToOne
    private Restaurant restaurant;

    @ManyToOne
    private User sender;

    private String senderRole; // CUSTOMER / OWNER
    private String message;

    @Temporal(TemporalType.TIMESTAMP)
    private Date createdAt;
}