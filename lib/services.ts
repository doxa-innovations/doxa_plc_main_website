import type { Project, Service } from "@/content/types";

/** Both sides use the public readers, so an unpublished or deleted work disappears everywhere. */
export function relatedWork(service: Service, projects: Project[]) {
  const byId = new Map(projects.map((p) => [p.id, p]));
  return (service.exampleIds ?? []).flatMap((id) => byId.get(id) ?? []);
}

export function relatedServices(project: Project, services: Service[]) {
  const id = project.id;
  return id == null ? [] : services.filter((s) => s.exampleIds?.includes(id));
}

export function servicePrice(service: Service, ethiopia: boolean) {
  const amount = ethiopia
    ? service.etStartingFrom
    : service.startingFrom.amount;
  if (amount === "custom") return { label: "Custom quote" };
  const currency = ethiopia ? "ETB" : service.startingFrom.currency;
  const price = (ethiopia ? "ETB " : "$") + amount.toLocaleString("en-US");
  return {
    amount,
    currency,
    label: "From " + price + (service.billing === "monthly" ? "/mo" : ""),
  };
}
