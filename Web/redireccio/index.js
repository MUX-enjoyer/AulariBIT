// Envia qualsevol domini secundari (www.aularibit.cat, aularibit.com, www.aularibit.com)
// a https://aularibit.cat, mantenint el camí i la consulta. 301: és permanent.
export default {
	fetch(request) {
		const url = new URL(request.url);
		return Response.redirect(`https://aularibit.cat${url.pathname}${url.search}`, 301);
	},
};
