const fallbackObservations = [
  {
    id: 1,
    plant: "Busuioc",
    status: "in crestere",
    focus: "Lumina directa 4h/zi",
    notes: "Frunzele au devenit mai groase dupa mutarea pe pervaz.",
    date: "2024-06-03"
  },
  {
    id: 2,
    plant: "Craciunel",
    status: "stabil",
    focus: "Udare moderata",
    notes: "Nu tolereaza soarele puternic; am adaugat turba pentru drenaj.",
    date: "2024-05-28"
  },
  {
    id: 3,
    plant: "Feriga",
    status: "fragil",
    focus: "Umiditate ridicata",
    notes: "Frunzele noi apar doar cand pulverizez zilnic.",
    date: "2024-05-24"
  }
];

const fallbackResources = [
  {
    title: "Fiziologia plantelor - notite de curs",
    type: "PDF",
    details: "Rezumat din capitolul despre fotosinteza si gestionarea apei la plante.",
    link: "https://en.wikipedia.org/wiki/Plant_physiology"
  },
  {
    title: "Ghid rapid de udare",
    type: "fisa",
    details: "Schema de udare pentru plante de apartament in functie de sezon si lumina.",
    link: "https://www.rhs.org.uk/plants/types/houseplants/watering-houseplants"
  },
  {
    title: "Calendar de repicare 2024",
    type: "tabel",
    details: "Lunar, ce plante suportă repicare si recomandari de substrat.",
    link: "https://www.gardenersworld.com/how-to/grow-plants/repotting/"
  }
];

function Header() {
  return (
    <header>
      <div>
        <p className="eyebrow">Proiect laborator</p>
        <h1>Jurnal de ingrijire a plantelor</h1>
        <p className="subhead">Mic dashboard React pentru a nota observatiile din saptamana curenta.</p>
      </div>
      <div className="tag basic">React + JavaScript</div>
    </header>
  );
}

function Stats({ observations }) {
  const fragile = observations.filter((item) => item.status === "fragil").length;
  const stable = observations.filter((item) => item.status === "stabil").length;
  const growing = observations.filter((item) => item.status === "in crestere").length;

  return (
    <section className="panel stats">
      <div>
        <p className="label">Total plante urmarite</p>
        <p className="big-number">{observations.length}</p>
      </div>
      <div className="stat-chip">
        <span className="dot good" /> {growing} in crestere
      </div>
      <div className="stat-chip">
        <span className="dot ok" /> {stable} stabile
      </div>
      <div className="stat-chip">
        <span className="dot warn" /> {fragile} sensibile
      </div>
    </section>
  );
}

function ObservationCard({ item }) {
  return (
    <article className="panel card">
      <div className="card-top">
        <div>
          <p className="label">{item.date}</p>
          <h3>{item.plant}</h3>
        </div>
        <span className="tag">{item.status}</span>
      </div>
      <p className="focus">{item.focus}</p>
      <p className="notes">{item.notes}</p>
    </article>
  );
}

function ObservationList({ observations }) {
  return (
    <section>
      <div className="section-head">
        <h2>Observatii recente</h2>
        <p className="label">Ultimele intrari din laborator</p>
      </div>
      <div className="grid">
        {observations.map((item) => (
          <ObservationCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function ResourceList({ resources, onSelect }) {
  return (
    <section className="panel resources">
      <div className="section-head">
        <h2>Resurse folosite</h2>
        <p className="label">Pentru referinta rapida la curs</p>
      </div>
      <ul>
        {resources.map((res) => (
          <li key={res.title}>
            <div>
              <strong>{res.title}</strong>
              <p className="label">{res.type}</p>
            </div>
            <button className="link" type="button" onClick={() => onSelect(res)}>
              Deschide
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AddObservation({ onAdd }) {
  const [form, setForm] = React.useState({
    plant: "",
    status: "in crestere",
    focus: "",
    notes: "",
    date: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.plant || !form.date || !form.focus || !form.notes) return;
    onAdd({ ...form });
    setForm({ plant: "", status: "in crestere", focus: "", notes: "", date: "" });
  };

  return (
    <section className="panel form">
      <div className="section-head">
        <h2>Adauga o notita</h2>
        <p className="label">Mic formular pentru a demonstra state in React</p>
      </div>
      <form onSubmit={handleSubmit}>
        <label>
          Planta
          <input name="plant" value={form.plant} onChange={handleChange} placeholder="Ex: Monstera" />
        </label>
        <label>
          Data
          <input name="date" type="date" value={form.date} onChange={handleChange} />
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="in crestere">in crestere</option>
            <option value="stabil">stabil</option>
            <option value="fragil">fragil</option>
          </select>
        </label>
        <label>
          Focus
          <input
            name="focus"
            value={form.focus}
            onChange={handleChange}
            placeholder="Udare, lumina, substrat..."
          />
        </label>
        <label>
          Observatii
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows="3"
            placeholder="Ce ai incercat, ce ai observat"
          />
        </label>
        <button type="submit">Salveaza</button>
      </form>
    </section>
  );
}

function ResourceModal({ resource, onClose }) {
  if (!resource) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="label">{resource.type}</p>
            <h3>{resource.title}</h3>
          </div>
          <button type="button" className="close" onClick={onClose}>
            Inchide
          </button>
        </div>
        <p className="notes">{resource.details}</p>
        {resource.link && (
          <a className="link" href={resource.link} target="_blank" rel="noreferrer">
            Deschide sursa
          </a>
        )}
      </div>
    </div>
  );
}

function App() {
  const [observations, setObservations] = React.useState([]);
  const [resources, setResources] = React.useState(fallbackResources);
  const [selectedResource, setSelectedResource] = React.useState(null);

  React.useEffect(() => {
    fetch("/api/observations")
      .then((res) => res.json())
      .then((payload) => setObservations(payload.data || fallbackObservations))
      .catch(() => setObservations(fallbackObservations));

    fetch("/api/resources")
      .then((res) => res.json())
      .then((payload) => setResources(payload.data || fallbackResources))
      .catch(() => setResources(fallbackResources));
  }, []);

  const handleAdd = async (entry) => {
    try {
      const res = await fetch("/api/observations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
      });
      if (!res.ok) throw new Error("Request failed");
      const payload = await res.json();
      const saved = payload.data || { ...entry, id: Date.now() };
      setObservations((prev) => [saved, ...prev]);
    } catch (err) {
      console.error("Nu pot trimite catre backend, adaug local.", err);
      setObservations((prev) => [{ ...entry, id: Date.now() }, ...prev]);
    }
  };

  return (
    <main>
      <Header />
      <Stats observations={observations} />
      <ObservationList observations={observations} />
      <AddObservation onAdd={handleAdd} />
      <ResourceList resources={resources} onSelect={setSelectedResource} />
      <ResourceModal resource={selectedResource} onClose={() => setSelectedResource(null)} />
    </main>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
