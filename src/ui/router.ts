// En liten router. Den översätter adressen i webbläsaren till en vy.
//
// Den gör fyra saker:
// 1. Matchar adressen mot en lista med vägar, till exempel /u/:login.
// 2. Fångar klick på länkar så att sidan inte laddas om.
// 3. Byter adress med history.pushState.
// 4. Lyssnar på popstate, som körs när användaren klickar bakåt eller framåt.
//
// Parametrar i adressen är strängar från användaren. De är data utifrån
// och ska kontrolleras av den som tar emot dem.

export type Params = Record<string, string>;

export type Route = {
  path: string;
  view: (params: Params, query: URLSearchParams) => void;
};

export type Router = {
  navigate: (url: string) => void;
  start: () => void;
};

function segments(path: string): string[] {
  return path.split("/").filter((segment) => segment !== "");
}

// /u/:login matchar /u/anna och ger { login: "anna" }.
function match(routePath: string, pathname: string): Params | undefined {
  const routeParts = segments(routePath);
  const pathParts = segments(pathname);
  if (routeParts.length !== pathParts.length) return undefined;

  const params: Params = {};
  for (const [index, routePart] of routeParts.entries()) {
    const pathPart = pathParts[index];
    if (routePart.startsWith(":")) {
      params[routePart.slice(1)] = decodeURIComponent(pathPart);
    } else if (routePart !== pathPart) {
      return undefined;
    }
  }
  return params;
}

export function createRouter(routes: Route[], notFound: () => void): Router {
  function render(): void {
    const query = new URLSearchParams(location.search);
    for (const route of routes) {
      const params = match(route.path, location.pathname);
      if (params) return route.view(params, query);
    }
    notFound();
  }

  function navigate(url: string): void {
    if (url !== location.pathname + location.search) history.pushState(null, "", url);
    render();
  }

  function onClick(event: MouseEvent): void {
    // Låt webbläsaren sköta ny flik, mittenklick och liknande.
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest("a");
    if (!link || link.target || link.hasAttribute("download")) return;
    if (link.origin !== location.origin) return;

    event.preventDefault();
    navigate(link.pathname + link.search);
  }

  function start(): void {
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", render);
    render();
  }

  return { navigate, start };
}
