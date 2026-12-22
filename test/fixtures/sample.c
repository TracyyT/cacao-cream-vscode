#include <stdio.h>
#include <stdlib.h>
#include "roast.h"

#define MAX_BATCH 64
#define SQUARE(x) ((x) * (x))

typedef struct {
    const char *origin;
    double weight;
    unsigned int flags;
} batch_t;

static int compare(const void *a, const void *b) {
    const batch_t *x = (const batch_t *)a, *y = (const batch_t *)b;
    return (x->weight > y->weight) - (x->weight < y->weight);
}

int main(int argc, char **argv) {
    batch_t batches[MAX_BATCH] = {{"Ecuador", 12.5, 0x1u}, {"Ghana", 3.0f, 0}};
    qsort(batches, 2, sizeof(batch_t), compare);
    for (int i = 0; i < 2; ++i) {
        printf("%-10s %6.2f kg\t%d\n", batches[i].origin, batches[i].weight, SQUARE(i));
    }
    return argc > 1 ? EXIT_FAILURE : EXIT_SUCCESS;
}
