export default function () {

	const rearrangeDivSections = (orderString) => {
		const divContainer = document.getElementById('main-container');
		if (!divContainer) return;
		const divs = Array.from(divContainer.children);
		
		console.log(divs);

		const orderArray = orderString.split('|').map(Number);
		
		console.log(orderArray);

		const sortedDivs = [];
		for (const order of orderArray) {
		const div = divs.find(div => Number(div.dataset.order) === order);
			if (div) {
				sortedDivs.push(div);
			}
		}

		divContainer.innerHTML = ''; // Clear the container
		
		console.log(sortedDivs);

		for (const div of sortedDivs) {
			divContainer.appendChild(div); // Append the divs in the new order
			}
		};
	
	// Example usage:
	const orderString = $("#main-container").data("sections");
	rearrangeDivSections(orderString);

}
