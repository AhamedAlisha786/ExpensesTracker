package com.example.LoanApp.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ExpenseResponse {
	private Long          id;
    private Double        amount;
    private String        category;
    private String        description;
    private LocalDate     date;
    private String        type;
    private List<String>  tags;
    private String        recurring;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public void setId(Long id) {
    		this.id = id;
    }
    public Long getId() {
			return id;
	}
    public void setAmount(Double amount) {
		this.amount = amount;
	}
	public Double getAmount() {
		return amount;
	}
	public void setCategory(String category) {
		this.category = category;
	}
	public String getCategory() {
		return category;
	}
	public void setDescription(String description) {
		this.description = description;
	}
	public String getDescription() {
		return description;
	}
	public void setDate(LocalDate date) {
		this.date = date;
	}
	public LocalDate getDate() {
		return date;
	}
	public void setType(String type) {
		this.type = type;
	}
	public String getType() {
		return type;
	}
	public void setTags(List<String> tags) {
		this.tags = tags;
	}
	public List<String> getTags() {
		return tags;
	}
	public void setRecurring(String recurring) {
		this.recurring = recurring;
	}
	public String getRecurring() {
		return recurring;
	}
	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}
	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}
	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}
}
