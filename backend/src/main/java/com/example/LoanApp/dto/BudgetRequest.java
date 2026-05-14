package com.example.LoanApp.dto;

import java.util.Map;

public class BudgetRequest {
	private Double monthlyLimit;
    private Map<String, Double> categoryLimits;
    
    public void setMonthlyLimit(Double monthlyLimit) {
    			this.monthlyLimit = monthlyLimit;
    }
    public Double getMonthlyLimit() {
    					return monthlyLimit;
    }
	public void setCategoryLimits(Map<String, Double> categoryLimits) {
		this.categoryLimits = categoryLimits;
	}
	public Map<String, Double> getCategoryLimits() {
		return categoryLimits;
	}
}
