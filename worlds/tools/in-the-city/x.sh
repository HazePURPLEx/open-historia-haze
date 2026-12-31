T=${T:-110} /tmp/play/p.sh | grep -v "^ *at \|^--log\|basemap\|Failed to fetch\|parallel_shader" | cut -c1-1500
