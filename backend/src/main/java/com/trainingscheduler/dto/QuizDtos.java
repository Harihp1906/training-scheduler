package com.trainingscheduler.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class QuizDtos {
    private QuizDtos() {}

    /** correctIndex is null in the copy sent to students. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record QuestionDto(String text, List<String> options, Integer correctIndex) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record QuizResponse(Long id, Long courseId, String courseTitle, String type, String chapter, int timeLimitSeconds,
                               int passScorePercent, String status, List<QuestionDto> questions, Long attempts) {}

    public record QuestionRequest(
            @NotBlank(message = "Every question needs text") @Size(max = 500) String text,
            @NotNull @Size(min = 2, max = 6, message = "Each question needs 2 to 6 options") List<@NotBlank(message = "Options cannot be empty") @Size(max = 300) String> options,
            @NotNull @Min(0) Integer correctIndex) {}

    public record QuizRequest(
            @NotNull(message = "Choose a course") Long courseId,
            @NotBlank String type,
            @NotBlank(message = "Chapter is required") @Size(max = 200) String chapter,
            @NotNull @Min(value = 60, message = "The time limit must be at least 1 minute") @Max(value = 18000, message = "The time limit can be at most 300 minutes") Integer timeLimitSeconds,
            @NotNull @Min(1) @Max(100) Integer passScorePercent,
            @NotBlank String status,
            @NotEmpty(message = "Add at least one question") @Size(max = 100) List<@Valid QuestionRequest> questions) {}

    public record QuizAttemptRequest(@NotNull List<Integer> answers) {}

    public record QuizResult(int score, int correct, int total, boolean passed) {}
}
