import {
  Form,
  Link,
  NavLink,
  Outlet,
  isRouteErrorResponse,
  useLoaderData,
  useLocation,
  useNavigation,
  useRevalidator,
  useRouteError,
} from 'react-router';
import { listLoader, detailLoader, query } from './catalog';
import './style.css';

function Layout() {
  return (
    <>
      <header>
        <nav>
          <Link className="brand" to="/?page=1">
            <span aria-hidden="true">✳</span> Portal Index
          </Link>
          <NavLink to="/?page=1">Catalog</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

function SearchHeader({ search }: { search: string }) {
  return (
    <section className="intro">
      <div>
        <small>Rick and Morty / Field guide</small>
        <h1>Characters</h1>
      </div>
      <search>
        <Form key={search} action="/">
          <input type="hidden" name="page" value="1" />
          <input
            aria-label="Character name"
            name="search"
            type="search"
            placeholder="Search by name"
            defaultValue={search}
          />
          <button>Search</button>
        </Form>
      </search>
    </section>
  );
}
function Pagination() {
  const { page, search, info } = useLoaderData<typeof listLoader>();
  return (
    <nav aria-label="Pagination">
      {page > 1 && <Link to={'/' + query(page - 1, search)}>← Previous</Link>}
      <span>
        Page {page} of {info.pages}
      </span>
      {page < info.pages && <Link to={'/' + query(page + 1, search)}>Next →</Link>}
    </nav>
  );
}
function CharacterGrid() {
  const { page, search, results } = useLoaderData<typeof listLoader>();
  return (
    <div className="grid">
      {results.map((c) => (
        <NavLink key={c.id} to={'/character/' + c.id + query(page, search)} className="card">
          <img src={c.image} alt="" width="300" height="300" />
          <div>
            <strong>{c.name}</strong>
            <span>
              <i data-status={c.status} />
              {c.status} · {c.species}
            </span>
          </div>
        </NavLink>
      ))}
    </div>
  );
}
function Catalog() {
  const { search, results, info } = useLoaderData<typeof listLoader>();
  const pending = useNavigation().location;
  const loadingDetail = pending?.pathname.startsWith('/character/');
  return (
    <>
      <SearchHeader search={search} />
      <div className="workspace">
        <section className="list" aria-label="Characters">
          <div className="toolbar">
            <strong>{info.count} characters</strong>
            {search && <Link to="/?page=1">Clear search</Link>}
            {pending && !loadingDetail && <output>Loading…</output>}
          </div>
          {results.length === 0 ? (
            <p>No characters found. Try another name.</p>
          ) : (
            <>
              <CharacterGrid />
              <Pagination />
            </>
          )}
        </section>
        {loadingDetail ? (
          <aside>
            <output>Loading character…</output>
          </aside>
        ) : (
          <Outlet />
        )}
      </div>
    </>
  );
}

function showDetail(node: HTMLElement | null) {
  if (node && window.innerWidth <= 760) node.scrollIntoView?.();
}
function Detail() {
  const c = useLoaderData<typeof detailLoader>();
  const { search } = useLocation();
  return (
    <aside aria-label="Character details" ref={showDetail}>
      <Link to={'/' + search}>Close ×</Link>
      <img src={c.image} alt={c.name} />
      <h2>{c.name}</h2>
      <dl>
        <dt>Status</dt>
        <dd>{c.status}</dd>
        <dt>Species</dt>
        <dd>{c.species}</dd>
        <dt>Origin</dt>
        <dd>{c.origin.name}</dd>
        <dt>Last known location</dt>
        <dd>{c.location.name}</dd>
        <dt>Episodes</dt>
        <dd>{c.episode.length}</dd>
      </dl>
    </aside>
  );
}

function About() {
  return (
    <section>
      <h1>About</h1>
      <p>
        Portal Index is a Rick and Morty character guide built by{' '}
        <a href="https://github.com/maeb44">maeb44</a> for the{' '}
        <a href="https://rs.school/courses/reactjs">RS School React course</a>.
      </p>
    </section>
  );
}
function Missing() {
  return (
    <section>
      <h1>404</h1>
      <p>Page not found.</p>
      <Link to="/?page=1">Back to catalog</Link>
    </section>
  );
}
function Failure() {
  const error = useRouteError();
  const retry = useRevalidator();
  const { search } = useLocation();
  return (
    <aside role="alert">
      {isRouteErrorResponse(error) && error.status === 404 ? (
        <Missing />
      ) : (
        <>
          <p>Could not load characters.</p>
          <button onClick={() => void retry.revalidate()}>Try again</button>{' '}
          <Link to={'/' + search}>Back to list</Link>
        </>
      )}
    </aside>
  );
}

export const routes = [
  {
    path: '/',
    Component: Layout,
    hydrateFallbackElement: (
      <main>
        <output>Loading characters…</output>
      </main>
    ),
    children: [
      {
        Component: Catalog,
        loader: listLoader,
        ErrorBoundary: Failure,
        children: [
          { index: true },
          {
            path: 'character/:id',
            loader: detailLoader,
            Component: Detail,
            ErrorBoundary: Failure,
          },
        ],
      },
      { path: 'about', Component: About },
      { path: '*', Component: Missing },
    ],
  },
];
