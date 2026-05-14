package com.example.LoanApp.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public class Reportdto {
	public static class TransactionRow {
        private Long id;
        private LocalDate date;
        private String description;
        private String category;
        private Double amount;
        private String tags;
 
        public TransactionRow(Long id, LocalDate date, String description,
                              String category, Double amount, String tags) {
            this.id = id;
            this.date = date;
            this.description = description;
            this.category = category;
            this.amount = amount;
            this.tags = tags;
        }
 
        public Long getId()            { return id; }
        public LocalDate getDate()     { return date; }
        public String getDescription() { return description; }
        public String getCategory()    { return category; }
        public Double getAmount()      { return amount; }
        public String getTags()        { return tags; }
    }
 
    // Summary totals for the date range
    public static class Summary {
        private Double totalExpenses;
        private int transactionCount;
        private Map<String, Double> categoryTotals; // { "Food": 1200.0, ... }
 
        public Summary(Double totalExpenses, int transactionCount,
                       Map<String, Double> categoryTotals) {
            this.totalExpenses = totalExpenses;
            this.transactionCount = transactionCount;
            this.categoryTotals = categoryTotals;
        }
 
        public Double getTotalExpenses()              { return totalExpenses; }
        public int getTransactionCount()              { return transactionCount; }
        public Map<String, Double> getCategoryTotals(){ return categoryTotals; }
    }
 
    // Full response payload
    public static class ReportPayload {
        private String from;
        private String to;
        private Summary summary;
        private List<TransactionRow> transactions;
 
        public ReportPayload(String from, String to,
                             Summary summary, List<TransactionRow> transactions) {
            this.from = from;
            this.to = to;
            this.summary = summary;
            this.transactions = transactions;
        }
 
        public String getFrom()                      { return from; }
        public String getTo()                        { return to; }
        public Summary getSummary()                  { return summary; }
        public List<TransactionRow> getTransactions(){ return transactions; }
    }
}
