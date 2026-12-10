#include <omp.h>
#include <stdio.h>
// Una fila per thread, i cada thread incrementa tota la seva fila R vegades.
// 24 int per fila (96 bytes, línia i mitja de 64 bytes) sense padding; amb padding, 32 (dues línies justes).
// És l'exemple dels apunts (6 columnes, 4 per línia, 2 de padding) multiplicat per 4.
#define COLS 24
#define PAD 8
#define R 20000000L
#define MAXT 16
volatile int sense[MAXT][COLS] __attribute__((aligned(64)));
volatile int amb[MAXT][COLS + PAD] __attribute__((aligned(64)));
int main(void) {
	int ts[] = {1, 1, 2, 4, 8, 16};
	for (int k = 0; k < 6; k++) {
		int nt = ts[k];
		double b1 = 1e9, b2 = 1e9;
		for (int rep = 0; rep < 5; rep++) {
			double t0 = omp_get_wtime();
			#pragma omp parallel num_threads(nt)
			{ int id = omp_get_thread_num(); for (long r = 0; r < R; r++) for (int j = 0; j < COLS; j++) sense[id][j]++; }
			double t1 = omp_get_wtime();
			#pragma omp parallel num_threads(nt)
			{ int id = omp_get_thread_num(); for (long r = 0; r < R; r++) for (int j = 0; j < COLS; j++) amb[id][j]++; }
			double t2 = omp_get_wtime();
			if (t1 - t0 < b1) b1 = t1 - t0;
			if (t2 - t1 < b2) b2 = t2 - t1;
		}
		printf("%d %.3f %.3f\n", nt, b1, b2);
	}
}
