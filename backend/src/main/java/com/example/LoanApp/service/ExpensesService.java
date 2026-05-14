package com.example.LoanApp.service;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.LoanApp.dto.ExpenseRequest;
import com.example.LoanApp.dto.ExpenseResponse;
import com.example.LoanApp.entity.Expenses;
import com.example.LoanApp.entity.User;
import com.example.LoanApp.repository.ExpenseRepository;
import com.example.LoanApp.repository.UserRepository;

@Service
public class ExpensesService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository    userRepository;
    
    public ExpensesService(ExpenseRepository expenseRepository, UserRepository userRepository) {
		this.expenseRepository = expenseRepository;
		this.userRepository = userRepository;
	}
    
    // POST /api/expenses/add
    public ExpenseResponse add(String email, ExpenseRequest req) {
        User user = getUser(email);
        Expenses e = new Expenses();
        e.setUser(user);
        e.setAmount(req.getAmount());
        e.setCategory(req.getCategory());
        e.setDescription(req.getDescription());
        e.setDate(req.getDate());
        e.setType(req.getType());
        e.setTags(tagsToString(req.getTags()));
        e.setRecurring(req.getRecurring() != null ? req.getRecurring() : "none");
        return toResponse(expenseRepository.save(e));
    }

    // GET /api/expenses/getall
    public List<ExpenseResponse> getAll(String email) {
        User user = getUser(email);
        return expenseRepository
                .findByUserIdOrderByDateDesc(user.getId())
                .stream().map(this::toResponse)
                .collect(Collectors.toList());
    }

    // PUT /api/expenses/update/{id}
    public ExpenseResponse update(String email, Long id, ExpenseRequest req) {
        User user = getUser(email);
        Expenses e = expenseRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Expense not found or access denied."));
        e.setAmount(req.getAmount());
        e.setCategory(req.getCategory());
        e.setDescription(req.getDescription());
        e.setDate(req.getDate());
        e.setType(req.getType());
        e.setTags(tagsToString(req.getTags()));
        if (req.getRecurring() != null) e.setRecurring(req.getRecurring());
        expenseRepository.save(e);
        return toResponse(e);
    }

    // DELETE /api/expenses/delete/{id}
//    public void delete(String email, Long id) {
//        User user = getUser(email);
//        Expenses e = expenseRepository.findByIdAndUserId(id, user.getId())
//                .orElseThrow(() -> new RuntimeException("Expense not found or access denied."));
//        expenseRepository.delete(e);
//    }

    // ── Helpers ──────────────────────────────────────────────
    private User getUser(String email) {
        return userRepository.findByEmail(email);
//                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }
    private String tagsToString(List<String> tags) {
        if (tags == null || tags.isEmpty()) return "";
        return String.join(",", tags);
    }
    private List<String> stringToTags(String tags) {
        if (tags == null || tags.isBlank()) return Collections.emptyList();
        return Arrays.stream(tags.split(",")).map(String::trim)
                .filter(s -> !s.isEmpty()).collect(Collectors.toList());
    }
    private ExpenseResponse toResponse(Expenses e) {
//        return ExpenseResponse.builder()
//                .id(e.getId()).amount(e.getAmount()).category(e.getCategory())
//                .description(e.getDescription()).date(e.getDate()).type(e.getType())
//                .tags(stringToTags(e.getTags())).recurring(e.getRecurring())
//                .createdAt(e.getCreatedAt()).updatedAt(e.getUpdatedAt()).build();
		ExpenseResponse res = new ExpenseResponse();
		res.setId(e.getId());
		res.setAmount(e.getAmount());
		res.setCategory(e.getCategory());
		res.setDescription(e.getDescription());
		res.setDate(e.getDate());
		res.setType(e.getType());
		res.setTags(stringToTags(e.getTags()));
		res.setRecurring(e.getRecurring());
//		res.setCreatedAt(e.getCreatedAt());
//		res.setUpdatedAt(e.getUpdatedAt());
		return res;
    }
}
