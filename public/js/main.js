console.log("js file loaded");

const pokemonList = document.getElementById("pokemonList");

let offset = 0;
const limit = 10;
let isLoading = false;
let hasMorePokemon = true;

function createPokemonCard(name, sprite, stats) {
	const card = document.createElement("div");
	card.className = "pokemon-card";
	card.innerHTML = `
		<div class="hovereffect pokemon-card_media">
			<img class="img-responsive pokemon-card_image" src="${sprite}" alt="${name}" />
			<div class="overlay pokemon-card_overlay">
				<div class="card-overlay pokemon-card_stats">
					<h3>Stats</h3>
					<ul>
						<li>HP: ${stats[0].base_stat || 0}</li>
						<li>Attack: ${stats[1].base_stat || 0}</li>
						<li>Defense: ${stats[2].base_stat || 0}</li>
						<li>Special Attack: ${stats[3].base_stat || 0}</li>
						<li>Special Defense: ${stats[4].base_stat || 0}</li>
						<li>Speed: ${stats[5].base_stat || 0}</li>
					</ul>
				</div>
			</div>
		</div>
		<div class="pokemon-card_name">${name}</div>
	`;
	return card;
}

async function loadPokemon() {
	if (isLoading || !hasMorePokemon) return;

	isLoading = true;

	try {
		const response = await fetch(
			`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`
		);
		const data = await response.json();

		if (!data.results.length) {
			hasMorePokemon = false;
			return;
		}

		const pokemonDetails = await Promise.all(
			data.results.map(async pokemon => {
				const detailResponse = await fetch(pokemon.url);
				return detailResponse.json();
			})
		);

		pokemonDetails.forEach(pokemon => {
			const sprite =
				pokemon.sprites.other["official-artwork"].front_default || pokemon.sprites.front_default;

			pokemon.name = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1).toLowerCase();

			const card = createPokemonCard(pokemon.name, sprite, pokemon.stats);
			pokemonList.appendChild(card);
		});

		offset += limit;
		if (data.results.length < limit) {
			hasMorePokemon = false;
		}
	} catch (error) {
		console.error("Failed to load Pokémon:", error);
	} finally {
		isLoading = false;
	}
}

// document.addEventListener("scroll", () => {
// 	const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
// 	const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
// 	const clientHeight = document.documentElement.clientHeight || document.body.clientHeight;
// 	const threshold = 200;
// 	if (scrollTop + clientHeight >= scrollHeight - threshold) {
// 		loadPokemon();
// 	}
// });

const loader = document.querySelector(".loader");
const loadMoreButton = document.getElementById("loadMore");

loader.style.display = "none";
loadMoreButton.style.display = "inline-block";

async function loadPokemonButton() {
	loader.style.display = "inline-block";
	loadMoreButton.style.display = "none";

	try {
		await new Promise(resolve => setTimeout(resolve, 3000));
		await loadPokemon();
	} finally {
		loader.style.display = "none";
		loadMoreButton.style.display = "inline-block";
	}
}

loadMoreButton.addEventListener("click", loadPokemonButton);

loadPokemon();
