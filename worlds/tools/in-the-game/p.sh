cat /home/user/open-historia-haze/scripts/space-age/play/helpers.js /tmp/play/fns.js - | curl -s --noproxy '*' -m "${T:-110}" --data-binary @- "http://localhost:4600/"
