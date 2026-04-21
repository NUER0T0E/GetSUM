#!/usr/bin/env python3
"""
Simple Python script to demonstrate exit codes.
Usage: python exit_code.py [exit_code]
If no argument is provided, exits with code 0.
"""

import sys

if __name__ == "__main__":
    if len(sys.argv) > 1:
        try:
            exit_code = int(sys.argv[1])
            sys.exit(exit_code)
        except ValueError:
            print("Invalid exit code. Please provide an integer.")
            sys.exit(1)
    else:
        print("No exit code provided. Exiting with 0.")
        sys.exit(0)
