package com.example.LoanApp.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class BudgetResponse {

    private Double monthlyLimit;
    private Map<String, Double> categoryLimits;
    private List<HistoryEntry> history;

    // ✅ Getters and Setters of BudgetResponse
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

    public void setHistory(List<HistoryEntry> history) {
        this.history = history;
    }
    public List<HistoryEntry> getHistory() {
        return history;
    }

    // ✅ Inner class with its OWN getters and setters INSIDE
    public static class HistoryEntry {
        private LocalDateTime date;
        private Double limit;

        public void setDate(LocalDateTime date) {
            this.date = date;
        }
        public LocalDateTime getDate() {
            return date;
        }

        public void setLimit(Double limit) {
            this.limit = limit;
        }
        public Double getLimit() {
            return limit;
        }
    }
}