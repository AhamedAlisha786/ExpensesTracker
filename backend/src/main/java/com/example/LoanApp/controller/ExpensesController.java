package com.example.LoanApp.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.LoanApp.dto.ExpenseRequest;
import com.example.LoanApp.dto.ExpenseResponse;
import com.example.LoanApp.service.ExpensesService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/expenses")
public class ExpensesController {
	
	private final ExpensesService expenseService;
	public ExpensesController(ExpensesService expenseService) {
		this.expenseService = expenseService;
	}
	@PostMapping("/add")
    public ResponseEntity<Map<String, Object>> add(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody ExpenseRequest req) {

        ExpenseResponse saved = expenseService.add(user.getUsername(), req); //where it is send to service and it is saved right 
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("ok", true, "data", saved));
    }
	
	// GET /api/expenses/getall
    @GetMapping("/getall")
    public ResponseEntity<Map<String, Object>> getAll(
            @AuthenticationPrincipal UserDetails user) {

        List<ExpenseResponse> list = expenseService.getAll(user.getUsername());
        return ResponseEntity.ok(Map.of("ok", true, "data", list));
    }

	
}
