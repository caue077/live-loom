import contextlib, io, json, os, sys
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'vendor'))
try:
    import yt_dlp
except ImportError:
    print(json.dumps({'error': 'yt-dlp não instalado. Execute python -m pip install --target vendor -r requirements.txt.'}, ensure_ascii=False)); sys.exit(1)
try:
    options = {'quiet': True, 'no_warnings': True, 'noplaylist': True, 'skip_download': True, 'format': 'best[protocol^=m3u8][vcodec!=none][acodec!=none]/bestvideo[protocol^=m3u8]+bestaudio[protocol^=m3u8]/bestvideo+bestaudio/best', 'socket_timeout': 40, 'js_runtimes': {'node': {}}, 'proxy': os.environ.get('CLIPFLOW_HTTP_PROXY')}
    captured_warnings = ''
    for attempt in range(2):
        try:
            warnings = io.StringIO()
            with contextlib.redirect_stderr(warnings), yt_dlp.YoutubeDL(options) as ydl:
                info = ydl.extract_info(sys.argv[1], download=False)
            break
        except Exception as exc:
            captured_warnings = warnings.getvalue().lower()
            text = (str(exc) + ' ' + captured_warnings).lower()
            if attempt or not any(term in text for term in ['timed out', 'timeout', '502 bad gateway', 'connection reset']):
                raise
    if info.get('live_status') != 'is_live' and info.get('is_live') is not True:
        raise ValueError('A transmissão não está ao vivo ou o link não aponta para uma live pública.')
    streams=info.get('requested_formats') or [info]
    if len(streams)>2 or any(not f.get('url') for f in streams):
        raise ValueError('Não foi encontrado um fluxo compatível com áudio e vídeo.')
    if len(streams)==1 and (streams[0].get('vcodec')=='none' or streams[0].get('acodec')=='none'):
        raise ValueError('Não foi encontrado um fluxo compatível com áudio e vídeo.')
    allowed={'user-agent','referer','origin','accept-language'}
    inputs=[]
    for stream in streams:
        headers={k:v for k,v in (stream.get('http_headers') or {}).items() if k.lower() in allowed and isinstance(v,str) and '\r' not in v and '\n' not in v}
        inputs.append({'url':stream['url'],'headers':headers})
    print(json.dumps({'inputs':inputs, 'title':info.get('title') or 'Live'}, ensure_ascii=False))
except Exception as e:
    message=(str(e)+' '+captured_warnings).lower()
    if any(x in message for x in ['winerror 10013', 'eacces', 'eperm', 'permission denied', 'forbidden by its access permissions']):
        reason='O servidor do aplicativo está sem permissão de rede para acessar a plataforma. Inicie o servidor com acesso à internet.'
    elif any(x in message for x in ['getaddrinfo failed', 'name or service not known', 'name resolution', 'temporary failure in name resolution', 'nodename nor servname']):
        reason='Falha de DNS ao localizar a plataforma ou o servidor de vídeo. Verifique sua conexão e DNS e tente novamente.'
    elif any(x in message for x in ['502 bad gateway', '503 service unavailable', '504 gateway', 'connection reset', 'proxyerror']):
        reason='A conexão com a plataforma falhou temporariamente. Tente novamente em alguns instantes.'
    elif any(x in message for x in ['timed out', 'timeout']):
        reason='A plataforma ou o servidor de vídeo demorou para responder. Tente novamente em alguns instantes.'
    elif any(x in message for x in ['requested format is not available','no video formats found']):
        reason='A plataforma não disponibilizou um formato compatível para esta live. Ela pode ter restrições de acesso ou estar temporariamente indisponível.'
    elif 'não foi encontrado um fluxo compatível' in message:
        reason='A live está disponível, mas não foi encontrado um formato com áudio e vídeo compatível.'
    elif any(x in message for x in ['offline', 'not currently live', 'not live', 'not broadcasting', 'not online', 'upcoming', 'não está ao vivo']):
        reason='A transmissão parece estar offline ou ainda não começou.'
    elif any(x in message for x in ['sign in', 'login', 'private', 'members-only', 'subscriber-only']):
        reason='A transmissão exige acesso privado ou autenticação, que ainda não são suportados.'
    elif '403' in message or '429' in message:
        reason='A plataforma recusou ou limitou o acesso à transmissão. Aguarde um pouco antes de tentar novamente.'
    elif 'http error 404' in message:
        reason='A plataforma não encontrou o canal ou a transmissão. Confira o link.'
    else:
        reason='Não foi possível obter a live. Verifique se ela está pública e ao vivo; a plataforma também pode estar bloqueando o acesso.'
    print(json.dumps({'error':reason},ensure_ascii=False)); sys.exit(1)
