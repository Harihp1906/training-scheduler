package com.trainingscheduler.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public final class CourseDtos {
    private CourseDtos() {}

    /** chapters is only filled on the detail endpoint. duration is text such as "8 weeks". */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record CourseResponse(Long id, String title, String category, String level, String description,
                                 String duration, int durationWeeks, int totalLessons, String thumbnailUrl,
                                 String contentKey, boolean published, Long students, List<Chapter> chapters) {}

    public record Chapter(String title, List<String> lessons, List<String> slugs) {}

    public record CourseRequest(
            @NotBlank(message = "Title is required") @Size(max = 150) String title,
            @Size(max = 60) String category,
            @Size(max = 30) String level,
            @Size(max = 40) String duration,
            @Min(1) @Max(104) Integer durationWeeks,
            @Size(max = 2000) String description,
            @Min(0) @Max(2000) Integer totalLessons,
            @Size(max = 500) String thumbnailUrl,
            Boolean published,
            @Size(max = 52, message = "A course can have at most 52 weeks") List<@Valid ChapterRequest> chapters) {}

    /** One week of the outline: its title and its lesson titles in order. */
    public record ChapterRequest(
            @NotBlank(message = "Every week needs a title") @Size(max = 150) String title,
            @jakarta.validation.constraints.NotEmpty(message = "Every week needs at least one lesson")
            @Size(max = 10, message = "A week can have at most 10 lessons")
            List<@NotBlank(message = "Lesson titles cannot be empty") @Size(max = 200) String> lessons) {}
}
