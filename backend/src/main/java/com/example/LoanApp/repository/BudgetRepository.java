package com.example.LoanApp.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.LoanApp.entity.Budget;
import com.example.LoanApp.entity.User;

public interface BudgetRepository extends JpaRepository<Budget, Long> {
	Optional<Budget> findByUser(User user);
}
