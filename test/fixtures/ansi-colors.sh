#!/usr/bin/env bash
# Prints the 16 ANSI colors as text and as backgrounds, plus typical
# success / warning / error output, for checking the terminal palette.
names=(black red green yellow blue magenta cyan white)
for i in "${!names[@]}"; do
  printf '\e[3%dm%-8s\e[0m \e[9%dmbright-%-8s\e[0m \e[4%dm   \e[0m \e[10%dm   \e[0m\n' \
    "$i" "${names[$i]}" "$i" "${names[$i]}" "$i" "$i"
done
printf '\n\e[1;32m✔ 42 tests passed\e[0m\n'
printf '\e[33m⚠ 2 warnings\e[0m: deprecated API usage\n'
printf '\e[1;31m✖ error\e[0m: \e[31mCannot find module "cacao"\e[0m\n'
printf '\e[2mdim text\e[0m  \e[1mbold text\e[0m  \e[4munderlined\e[0m  \e[7minverse\e[0m\n'
