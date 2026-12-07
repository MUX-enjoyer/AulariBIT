// Vídeos de YouTube dels capítols (camp «video» del YAML).

/** L'identificador d'11 caràcters d'un enllaç de YouTube, o null si no ho és. */
export function idYoutube(enllac: string): string | null {
	let url: URL;
	try {
		url = new URL(enllac);
	} catch {
		return null;
	}
	if (url.protocol !== 'https:') return null;
	const host = url.hostname.replace(/^(www|m)\./, '');
	let id: string | null = null;
	if (host === 'youtu.be') id = url.pathname.slice(1);
	else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
		if (url.pathname === '/watch') id = url.searchParams.get('v');
		else id = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null;
	}
	return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

/** Adreça del reproductor, sense galetes fins que no li dones al play. */
export const embedYoutube = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
