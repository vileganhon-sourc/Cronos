import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isAuthPage =
    pathname.startsWith('/login') ||
    pathname.startsWith('/cadastro') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/redefinir-senha');
  const isPendingPage = pathname.startsWith('/aguardando-aprovacao');

  // Redireciona usuários deslogados para a tela de login
  if (!user && !isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Verificações para usuários autenticados
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, is_approved')
      .eq('id', user.id)
      .maybeSingle();

    const isApproved = profile?.role === 'admin' || profile?.is_approved === true;

    // Se o usuário NÃO foi aprovado pelo Admin e tenta acessar páginas do sistema ou login
    if (!isApproved && !isPendingPage && !pathname.startsWith('/auth')) {
      const url = request.nextUrl.clone();
      url.pathname = '/aguardando-aprovacao';
      return NextResponse.redirect(url);
    }

    // Se o usuário JÁ está aprovado e tenta acessar /aguardando-aprovacao ou páginas de login
    if (isApproved && (isPendingPage || pathname === '/login' || pathname === '/cadastro')) {
      const url = request.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }

    // Proteção de rota /admin: apenas role === 'admin'
    if (pathname.startsWith('/admin') && profile?.role !== 'admin') {
      const url = request.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
