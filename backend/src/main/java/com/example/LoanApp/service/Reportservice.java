package com.example.LoanApp.service;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.LoanApp.dto.Reportdto;
import com.example.LoanApp.entity.Expenses;
import com.example.LoanApp.repository.ExpenseRepository;

@Service
public class Reportservice {
	
	private ExpenseRepository expensesRepo;
	public Reportservice(ExpenseRepository expensesRepo) {
		this.expensesRepo = expensesRepo;
	}
	 
    // ─────────────────────────────────────────────────────────────────────────
    // Build JSON report payload for a date range (expenses only)
    // ─────────────────────────────────────────────────────────────────────────
    public Reportdto.ReportPayload buildReport(Long userId, String from, String to) {
 
        List<Expenses> expenses = fetchExpenses(userId, from, to);
 
        // Total amount spent
        double total = expenses.stream()
                .mapToDouble(Expenses::getAmount)
                .sum();
 
        // Category breakdown  e.g. { "Food": 3200.0, "Transport": 800.0 }
        Map<String, Double> categoryTotals = expenses.stream()
                .collect(Collectors.groupingBy(
                        Expenses::getCategory,
                        Collectors.summingDouble(Expenses::getAmount)
                ));
 
        Reportdto.Summary summary = new Reportdto.Summary(total, expenses.size(), categoryTotals);
 
        List<Reportdto.TransactionRow> rows = expenses.stream()
                .map(e -> new Reportdto.TransactionRow(
                        e.getId(),
                        e.getDate(),
                        e.getDescription(),
                        e.getCategory(),
                        e.getAmount(),
                        e.getTags()
                ))
                .collect(Collectors.toList());
 
        return new Reportdto.ReportPayload(from, to, summary, rows);
    }
 
    // ─────────────────────────────────────────────────────────────────────────
    // Build CSV bytes for the same date range (expenses only)
    // ─────────────────────────────────────────────────────────────────────────
    public byte[] exportCsv(Long userId, String from, String to) {
 
        List<Expenses> expenses = fetchExpenses(userId, from, to);
 
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(baos, true, StandardCharsets.UTF_8);
 
        // Header — matches your frontend importCSV column expectations
        writer.println("\"Date\",\"Description\",\"Category\",\"Amount\",\"Tags\"");
 
        for (Expenses e : expenses) {
            writer.printf("\"%s\",\"%s\",\"%s\",\"%.2f\",\"%s\"%n",
                    e.getDate(),
                    esc(e.getDescription()),
                    esc(e.getCategory()),
                    e.getAmount(),
                    e.getTags() != null ? e.getTags() : ""
            );
        }
 
        writer.flush();
        return baos.toByteArray();
    }
 
    // ─────────────────────────────────────────────────────────────────────────
    // Shared helper — query DB for expenses in date range
    // ─────────────────────────────────────────────────────────────────────────
    private List<Expenses> fetchExpenses(Long userId, String from, String to) {
        LocalDate fromDate = LocalDate.parse(from);
        LocalDate toDate   = LocalDate.parse(to);
        return expensesRepo.findExpensesByUserAndDateRange(userId, fromDate, toDate);
    }
 
    private String esc(String s) {
        return s == null ? "" : s.replace("\"", "\"\"");
    }

}
