#include <omp.h>
#include <stdio.h>
#define N 400000000L
// v[id]++ amb els comptadors junts (false sharing) o separats 64 bytes (padding). Feina total fixa: N increments.
volatile long junts[64] __attribute__((aligned(64)));
volatile long separats[64 * 8] __attribute__((aligned(64)));
int main(void) {
	int ts[] = {1, 1, 2, 4, 8, 16};
	for (int k = 0; k < 6; k++) {
		int nt = ts[k];
		double best1 = 1e9, best2 = 1e9;
		for (int rep = 0; rep < 6; rep++) {
			double t0 = omp_get_wtime();
			#pragma omp parallel num_threads(nt)
			{ int id = omp_get_thread_num(); for (long i = 0; i < N / nt; i++) junts[id]++; }
			double t1 = omp_get_wtime();
			#pragma omp parallel num_threads(nt)
			{ int id = omp_get_thread_num(); for (long i = 0; i < N / nt; i++) separats[id * 8]++; }
			double t2 = omp_get_wtime();
			if (t1 - t0 < best1) best1 = t1 - t0;
			if (t2 - t1 < best2) best2 = t2 - t1;
		}
		printf("%d %.3f %.3f\n", nt, best1, best2);
	}
}
