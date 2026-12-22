package com.example.cacao;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/** Java fixture with generics, records, annotations and lambdas. */
public final class Sample {
    private static final int MAX_BATCH = 64;

    public record Batch(String origin, double weight) {}

    @FunctionalInterface
    interface Roast<T extends Batch> {
        Optional<String> apply(T batch) throws IllegalStateException;
    }

    @Deprecated(since = "0.1")
    public static String describe(List<Batch> batches) {
        return batches.stream()
            .filter(b -> b.weight() > 0.5d && b.origin() != null)
            .map(b -> String.format("%s: %.2f%n", b.origin(), b.weight()))
            .collect(Collectors.joining(", ", "[", "]"));
    }

    public static void main(String[] args) {
        var list = List.of(new Batch("Ghana", 1.5), new Batch("Peru", 0.2));
        Roast<Batch> roast = b -> Optional.of(b.origin().toUpperCase());
        System.out.println(describe(list) + roast.apply(list.get(0)).orElse("none") + MAX_BATCH + true);
    }
}
