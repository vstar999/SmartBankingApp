#!/usr/bin/env bash
set -euo pipefail
if [[ -n "${JAVA_HOME:-}" && -x "${JAVA_HOME}/bin/java" ]]; then
	:
elif [[ -x "/usr/libexec/java_home" ]]; then
	export JAVA_HOME="$(/usr/libexec/java_home -v 17 2>/dev/null || /usr/libexec/java_home)"
else
	echo "JAVA_HOME is not set and /usr/libexec/java_home was not found." >&2
	echo "Install a JDK (17+) and run: export JAVA_HOME=\$(/usr/libexec/java_home -v 17)" >&2
	exit 1
fi
exec ./mvnw spring-boot:run "$@"
