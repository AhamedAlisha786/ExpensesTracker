package com.example.LoanApp.entity;

import java.time.LocalDateTime;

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
@Table(name = "budget_history")
public class BudgetHistory {


	@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "budget_limit")
    private Double limit;

    private LocalDateTime date;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    public Long getId() {
    	return id;
    }
    public void setLimit(Double limit) {
		this.limit = limit;
	}
    	public Double getLimit() {
		return limit;
	}
			public void setDate(LocalDateTime date) {
		this.date = date;
	}
		public LocalDateTime getDate() {
		return date;
	}
		public void setUser(User user) {
		this.user = user;
	}
		public User getUser() {
		return user;
	}

}
