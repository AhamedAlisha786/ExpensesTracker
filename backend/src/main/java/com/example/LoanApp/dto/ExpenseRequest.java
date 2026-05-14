package com.example.LoanApp.dto;

import java.time.LocalDate;
import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class ExpenseRequest {

	@NotNull(message = "Amount is required.")
    @Positive(message = "Enter a valid amount.")
    private Double amount;

    @NotBlank(message = "Category is required.")
    private String category;

    private String description;

    @NotNull(message = "Date is required.")
    private LocalDate date;

    @NotBlank(message = "Type is required.")
    private String type;          // "expense" | "income"

    private List<String> tags;
    private String recurring;     // "none" | "weekly" | "monthly"
    
    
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
}
