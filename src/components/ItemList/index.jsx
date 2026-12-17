"use client";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Item, Search } from "..";
import { fetchItems } from "@/src/redux/actions/items/itemsAction";
import { getCategoriesData } from "@/src/routes/apiRequests";

const ALL = "all";
const OTHER = "other";

// Menu section: category filter, search, and explicit loading, error,
// empty and no-match states. Categories only label and group the items;
// if they cannot be loaded the menu still works as one list.
export default function ItemList() {
  const dispatch = useDispatch();
  const [searchItem, setSearchItem] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [categories, setCategories] = useState([]);
  // False on the server and the first client render: show the skeleton
  // (not "no dishes") until the first request has started.
  const [requested, setRequested] = useState(false);
  const { items, loading: fetching, error } = useSelector((state) => state.items);
  const loading = fetching || !requested;

  useEffect(() => {
    dispatch(fetchItems());
    setRequested(true);
    let active = true;
    getCategoriesData()
      .then((result) => {
        if (active && Array.isArray(result?.data)) setCategories(result.data);
      })
      .catch(() => {
        // handleRequest logged the status; the menu shows without groups.
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  const itemsArray = useMemo(
    () => (Array.isArray(items) ? items.filter((item) => item && typeof item === "object") : []),
    [items]
  );

  // Only categories that have items, in the API's order; items whose
  // category is unknown go to "More dishes".
  const groups = useMemo(() => {
    const known = categories.filter(
      (category) => category && typeof category._id === "string" && typeof category.categoryName === "string"
    );
    const result = known
      .map((category) => ({
        id: category._id,
        name: category.categoryName,
        items: itemsArray.filter((item) => item.categoryId === category._id),
      }))
      .filter((group) => group.items.length > 0);
    const knownIds = new Set(result.map((group) => group.id));
    const rest = itemsArray.filter((item) => !knownIds.has(item.categoryId));
    if (rest.length > 0) {
      result.push({ id: OTHER, name: result.length > 0 ? "More dishes" : "All dishes", items: rest });
    }
    return result;
  }, [categories, itemsArray]);

  const query = searchItem.trim().toLowerCase();
  const visibleGroups = groups
    .filter((group) => activeCategory === ALL || group.id === activeCategory)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => String(item.name ?? "").toLowerCase().includes(query)),
    }))
    .filter((group) => group.items.length > 0);
  const matchCount = visibleGroups.reduce((sum, group) => sum + group.items.length, 0);
  const filtered = query !== "" || activeCategory !== ALL;

  const resetFilters = () => {
    setSearchItem("");
    setActiveCategory(ALL);
  };

  let content;
  if (loading) {
    content = <MenuSkeleton />;
  } else if (error) {
    content = (
      <StatePanel
        role="alert"
        title="We couldn't load the menu"
        text="Please check your connection and try again."
        action={
          <button type="button" className="btn btn-primary" onClick={() => dispatch(fetchItems())}>
            Try again
          </button>
        }
      />
    );
  } else if (itemsArray.length === 0) {
    content = (
      <StatePanel title="The menu is being prepared" text="No dishes are available right now. Please check back soon." />
    );
  } else if (matchCount === 0) {
    content = (
      <StatePanel
        title="No dishes found"
        text={query ? `Nothing on the menu matches "${searchItem.trim()}".` : "This category has no dishes yet."}
        action={
          <button type="button" className="btn btn-secondary" onClick={resetFilters}>
            Show the whole menu
          </button>
        }
      />
    );
  } else {
    let index = 0;
    content = (
      <div className="space-y-12">
        {visibleGroups.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`}>
            <h3 id={`group-${group.id}`} className="mb-4 font-display capitalize text-2xl font-semibold text-ink-900">
              {group.name}{" "}
              <span className="ml-1 font-sans text-sm font-medium normal-case text-ink-700">
                {group.items.length} {group.items.length === 1 ? "dish" : "dishes"}
              </span>
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {group.items.map((item) => (
                <Item item={item} key={item._id} index={index++} />
              ))}
            </div>
          </section>
        ))}
      </div>
    );
  }

  return (
    <section id="menu" aria-labelledby="menu-heading" className="mx-auto max-w-page px-4 pb-24 pt-10 md:px-6 md:pt-14">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="menu-heading" className="font-display text-3xl font-semibold text-ink-900 md:text-4xl">
            Our menu
          </h2>
          <p className="mt-1 text-ink-700">Real prices, no surprises. Delivery fee shown at checkout.</p>
        </div>
        <Search value={searchItem} setSearchItem={setSearchItem} />
      </div>

      {groups.length > 1 && (
        <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          <div role="group" aria-label="Filter by category" className="flex w-max gap-2">
            {[{ id: ALL, name: "All" }, ...groups].map((group) => (
              <button
                key={group.id}
                type="button"
                aria-pressed={activeCategory === group.id}
                onClick={() => setActiveCategory(group.id)}
                className={`min-h-[44px] whitespace-nowrap rounded-full capitalize border px-5 font-semibold transition-colors duration-micro ease-warm-out ${
                  activeCategory === group.id
                    ? "border-ink-900 bg-ink-900 text-white"
                    : "border-ink-500 bg-white text-ink-900 hover:bg-cream-100"
                }`}
              >
                {group.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {loading ? "Loading the menu" : filtered && !error ? `${matchCount} ${matchCount === 1 ? "dish" : "dishes"} shown` : ""}
      </p>

      <div className="mt-8">{content}</div>
    </section>
  );
}

function StatePanel({ title, text, action, role }) {
  return (
    <div role={role} className="motion-fade mx-auto flex max-w-lg flex-col items-center rounded-2xl bg-white px-6 py-12 text-center shadow-card">
      <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="32" fill="#FBEEDC" />
        <ellipse cx="32" cy="38" rx="18" ry="9" fill="#FFF8EF" stroke="#B8321C" strokeWidth="2" />
        <path d="M24 22c-1.5 2 1.5 3.5 0 5.5M32 20c-1.5 2 1.5 3.5 0 5.5M40 22c-1.5 2 1.5 3.5 0 5.5" stroke="#B8321C" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p className="mt-4 font-display text-xl font-semibold text-ink-900">{title}</p>
      <p className="mt-1 text-ink-700">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Placeholder cards in the real card shape, so nothing jumps when the menu
// arrives; hidden from screen readers (the status line announces loading).
function MenuSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex overflow-hidden rounded-2xl bg-white shadow-card sm:flex-col">
          <div className="skeleton w-28 shrink-0 sm:aspect-[4/3] sm:w-full" />
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="skeleton h-5 w-2/3 rounded" />
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-4/5 rounded" />
            <div className="mt-2 flex items-center justify-between">
              <div className="skeleton h-5 w-16 rounded" />
              <div className="skeleton h-10 w-28 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
