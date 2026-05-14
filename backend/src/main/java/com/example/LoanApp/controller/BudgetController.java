package com.example.LoanApp.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.LoanApp.dto.BudgetRequest;
import com.example.LoanApp.service.BudgetService;
import com.example.LoanApp.dto.BudgetResponse;

@RestController
@RequestMapping("/api/budget")
public class BudgetController {
	private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @GetMapping("/get")
    public ResponseEntity<Map<String, Object>> get(
            @AuthenticationPrincipal UserDetails user) {
        BudgetResponse data = budgetService.get(user.getUsername());
        return ResponseEntity.ok(Map.of("ok", true, "data", data));
    }

    @PostMapping("/save")
    public ResponseEntity<Map<String, Object>> save(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody BudgetRequest req) {
    	System.out.println("Received budget save request: " + req.getMonthlyLimit() + ", categories: " + req.getCategoryLimits());
    	BudgetResponse data = budgetService.save(user.getUsername(), req);
        return ResponseEntity.ok(Map.of("ok", true, "data", data));
    }
}
