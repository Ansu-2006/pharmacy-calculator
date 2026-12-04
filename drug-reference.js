"use strict";

const searchForm = document.querySelector("#drug-search-form");
const drugInput = document.querySelector("#drug-query");
const apiStatus = document.querySelector("#api-status");
const drugResults = document.querySelector("#drug-results");

searchForm.addEventListener("submit", searchDrugLabels);
searchDrugLabels();

async function searchDrugLabels(event) {
  if (event) event.preventDefault();
  const query = drugInput.value.trim().replace(/[^\w\s-]/g, "");

  drugResults.replaceChildren();
  apiStatus.classList.remove("error");
  if (!query) {
    apiStatus.textContent = "Enter a drug or brand name to search.";
    apiStatus.classList.add("error");
    return;
  }

  apiStatus.textContent = "Loading public FDA data...";
  try {
    const url = new URL("https://api.fda.gov/drug/label.json");
    url.searchParams.set("search", `openfda.brand_name:"${query}"`);
    url.searchParams.set("limit", "3");
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        apiStatus.textContent = `No label information was found for “${query}”. Try another name.`;
        return;
      }
      throw new Error(`FDA data service returned HTTP ${response.status}.`);
    }

    const data = await response.json();
    const records = data.results ?? [];
    if (records.length === 0) {
      apiStatus.textContent = `No label information was found for “${query}”.`;
      return;
    }

    records.forEach((record) => {
      const brand = record.openfda?.brand_name?.[0]
        ?? record.openfda?.generic_name?.[0]
        ?? "Drug label";
      const summary = record.indications_and_usage?.[0]
        ?? record.purpose?.[0]
        ?? "This public label has no indication summary available.";
      const card = document.createElement("article");
      card.className = "drug-card";
      const title = document.createElement("strong");
      title.textContent = brand;
      const description = document.createElement("p");
      description.textContent = summary.replace(/\s+/g, " ").trim();
      card.append(title, description);
      drugResults.append(card);
    });
    apiStatus.textContent =
      `Showing ${records.length} public label result${records.length === 1 ? "" : "s"}.`;
  } catch (error) {
    console.error("Drug label lookup failed.", error);
    apiStatus.textContent = "Could not load FDA data. Check your connection and try again.";
    apiStatus.classList.add("error");
  }
}
