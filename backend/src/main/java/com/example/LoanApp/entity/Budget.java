package com.example.LoanApp.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "budgets")
public class Budget {
	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double monthlyLimit;

    // Store categoryLimits as JSON string — simpler than a join table
    @Column(columnDefinition = "TEXT")
    private String categoryLimits; // serialized as JSON: {"Food":500,"Transport":200}

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    public Long getId() {
		return id;
	}
    public void setMonthlyLimit(Double monthlyLimit) {
    			this.monthlyLimit = monthlyLimit;
    }
    public Double getMonthlyLimit() {
				return monthlyLimit;
	}
    public void setCategoryLimits(String categoryLimits) {
		this.categoryLimits = categoryLimits;
	}
	public String getCategoryLimits() {
		return categoryLimits;
	}
	public void setUser(User user) {
		this.user = user;
	}
	public User getUser() {
		return user;
	}
}
