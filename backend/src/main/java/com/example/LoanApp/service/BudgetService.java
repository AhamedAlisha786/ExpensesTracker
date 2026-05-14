package com.example.LoanApp.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

import com.example.LoanApp.dto.BudgetRequest;
import com.example.LoanApp.dto.BudgetResponse;
import com.example.LoanApp.entity.Budget;
import com.example.LoanApp.entity.BudgetHistory;
import com.example.LoanApp.entity.User;
import com.example.LoanApp.repository.BudgetHistoryRepository;
import com.example.LoanApp.repository.BudgetRepository;
import com.example.LoanApp.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class BudgetService {
	
	private final BudgetRepository budgetRepo;
    private final BudgetHistoryRepository historyRepo;
    private final UserRepository userRepo;
    private final ObjectMapper objectMapper; // Jackson — inject via constructor
    
    public BudgetService(BudgetRepository budgetRepo, BudgetHistoryRepository historyRepo, UserRepository userRepo, ObjectMapper objectMapper) {
		this.budgetRepo = budgetRepo;
		this.historyRepo = historyRepo;
		this.userRepo = userRepo;
		this.objectMapper = objectMapper;
	}

    // GET — load current budget + history
    public BudgetResponse get(String email) {
        User user = userRepo.findByEmail(email);

        Budget budget = budgetRepo.findByUser(user).orElse(null);
        List<BudgetHistory> history = historyRepo.findByUserOrderByDateAsc(user);

        BudgetResponse res = new BudgetResponse();
        if (budget != null) {
            res.setMonthlyLimit(budget.getMonthlyLimit());
            res.setCategoryLimits(parseCategoryLimits(budget.getCategoryLimits()));
        }
        res.setHistory(history.stream().map(h -> {
            BudgetResponse.HistoryEntry e = new BudgetResponse.HistoryEntry();
            e.setDate(h.getDate());
            e.setLimit(h.getLimit());
            return e;
        }).toList());

        return res;
    }

    // POST — save/update budget and append history
    public BudgetResponse save(String email, BudgetRequest req) {
        User user = userRepo.findByEmail(email);

        // Upsert budget (one active budget per user)
        Budget budget = budgetRepo.findByUser(user).orElse(new Budget());
        budget.setUser(user);
        budget.setMonthlyLimit(req.getMonthlyLimit());
        budget.setCategoryLimits(serializeCategoryLimits(req.getCategoryLimits()));
        budgetRepo.save(budget);

        // Append to history every time save is called
        BudgetHistory entry = new BudgetHistory();
        entry.setUser(user);
        entry.setLimit(req.getMonthlyLimit());
        entry.setDate(LocalDateTime.now());
        historyRepo.save(entry);

        return get(email);
//        return "Budget saved successfully.";
    }

    // Helpers for JSON serialization of categoryLimits
    private String serializeCategoryLimits(Map<String, Double> map) {
        try { return objectMapper.writeValueAsString(map); }
        catch (Exception e) { return "{}"; }
}
    private Map<String, Double> parseCategoryLimits(String json) {
        try { return objectMapper.readValue(json, new TypeReference<>() {}); }
        catch (Exception e) { return new HashMap<>(); }
    }
}