/*! Open Historia — how long the shader compiler of Windows takes for one shader © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// fxc.exe <file.hlsl> <ps_5_0 or vs_5_0>, with the flags the game itself gives it (ANGLE: optimization level 2).
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
typedef struct Blob Blob; typedef struct { HRESULT (WINAPI *q)(Blob*, const void*, void**); ULONG (WINAPI *a)(Blob*); ULONG (WINAPI *r)(Blob*); void* (WINAPI *ptr)(Blob*); SIZE_T (WINAPI *size)(Blob*); } Vt; struct Blob { Vt* v; };
typedef HRESULT (WINAPI *Compile)(const void*, SIZE_T, const char*, const void*, void*, const char*, const char*, UINT, UINT, Blob**, Blob**);
int main(int n, char** a) { HMODULE m = LoadLibraryA("d3dcompiler_47.dll"); if (!m) { printf("no dll\n"); return 2; } Compile c = (Compile)(void*)GetProcAddress(m, "D3DCompile"); FILE* f = fopen(a[1], "rb"); fseek(f, 0, SEEK_END); long l = ftell(f); rewind(f); char* s = malloc(l + 1); fread(s, 1, l, f); fclose(f); s[l] = 0;
  Blob *o = 0, *e = 0; LARGE_INTEGER q, t, u; QueryPerformanceFrequency(&q); QueryPerformanceCounter(&t); HRESULT h = c(s, l, 0, 0, 0, "main", a[2], 3u << 14, 0, &o, &e); QueryPerformanceCounter(&u);
  printf("%.2f s hr=%08lx size=%lu\n", (double)(u.QuadPart - t.QuadPart) / q.QuadPart, (unsigned long)h, o ? (unsigned long)o->v->size(o) : 0ul); if (FAILED(h) && e) printf("%.9000s\n", (char*)e->v->ptr(e)); return FAILED(h); }
