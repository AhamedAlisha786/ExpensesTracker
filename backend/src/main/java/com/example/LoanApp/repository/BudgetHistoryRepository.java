package com.example.LoanApp.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.LoanApp.entity.BudgetHistory;
import com.example.LoanApp.entity.User;

public interface BudgetHistoryRepository extends JpaRepository<BudgetHistory, Long> {
	List<BudgetHistory> findByUserOrderByDateAsc(User user);
}
