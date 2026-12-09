// Map page logic (from the original site). markerData is defined inline by the map template.
// loop over markerDate.
		// check if coordinates key contains an array of numbers
		// console log the title if it does not contain an array of numbers
		
		for(let i = 0; i < markerData.length; i++){
			let currentMarkerData = markerData[i];
			let pos = currentMarkerData.coordinates.replace(' ', '')
			pos = pos.split(',');
			let lat = parseFloat(pos[0]);
			let lng = parseFloat(pos[1]);
			if(isNaN(lat) || isNaN(lng)){
				console.log(currentMarkerData.title);
			}
		};
        
    console.log(markerData);

  let map, popup, Popup;
  let popupContentContainer = document.getElementById("map-popup");
  let popupSlidesContainer = document.querySelector(".map-popup-slides");
  let popupDataContainer = document.querySelector(".map-popup-data");
  let popupClose = document.querySelector(".map-popup-close");
  let popupNext = document.querySelector(".map-popup-next");
  let popupPrev = document.querySelector(".map-popup-prev");

  function initMap() {
    
    let markers = [];
    let center = { lat: 56.962033, lng: 24.122884 };
    let bounds = new google.maps.LatLngBounds();
    
    popupContentContainer.style.display = 'block';
    
    const map = new google.maps.Map(document.getElementById("map"), {
      zoom: 7,
      center: center,
      streetViewControl: false,
      fullscreenControl: false,
      mapTypeControl: false,
      mapId: '29933a93e5982cc', //'a26d19dd547f59a4'
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_CENTER,
      },
    });


    map.addListener("click", () => {
        popup.hide();
    });

 

    for(let i = 0; i < markerData.length; i++){
      let currentMarkerData = markerData[i];
      let pos = currentMarkerData.coordinates.replace(' ', '')
      
      pos = pos.split(',');
      let lat = parseFloat(pos[0]);
      let lng = parseFloat(pos[1]);
    
      pos = { lat: lat, lng: lng };
      
      bounds.extend(pos);

      let markerHTML = document.createElement("div");
      let markerImage = document.createElement("img");
      markerHTML.classList.add("map-marker");
      markerImage.classList.add("map-marker-image");
      markerImage.src = currentMarkerData.markerImage;

      markerHTML.style.setProperty("--colorDominant", currentMarkerData.colorDominant);
      markerHTML.style.setProperty("--colorAverage", currentMarkerData.colorAverage);
      markerHTML.style.setProperty("--colorContrast", currentMarkerData.colorContrast);

      markerHTML.append(markerImage);
      

      let marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: pos,
        title: currentMarkerData.title,
        content: markerHTML,
        collisionBehavior: currentMarkerData.collisionBehavior
      });

      //console.log(currentMarkerData.images);
      let popupImages = ``;
      for(let j = 0; j < currentMarkerData.images.length; j++){
        let url = currentMarkerData.images[j].url;
        let colorAverage = currentMarkerData.images[j].colorAverage;
        let active = false;
        if(j == 0){ active = true};
        popupImages += `
            <div class="map-popup-slide" data-active="${active}" style="background-color:${colorAverage}">
            <img src="${url}">
            </div>
        `
      }
      let popupData = `
    
        <h1>${currentMarkerData.title}</h1>
        <div class="location">${currentMarkerData.location}</div>
      
      `;
      
    // Add a click listener for each marker, and set up the info window.
    marker.addListener("click", ({ domEvent, latLng }) => {
        const { target } = domEvent;
       
        popup.hide();
        popup.position = pos;
        updatePopup();
        popup.draw();
        popup.fitInView();
        popup.show();

      });

      function updatePopup(){
        popupContentContainer.setAttribute('data-url',currentMarkerData.url)
        popupContentContainer.style.setProperty("--colorDominant", currentMarkerData.colorDominant);
        popupContentContainer.style.setProperty("--colorAverage", currentMarkerData.colorAverage);
        popupContentContainer.style.setProperty("--colorContrast", currentMarkerData.colorContrast);
        popupSlidesContainer.innerHTML = popupImages;
        popupDataContainer.innerHTML = popupData;
      }

			markers.push(marker);
    }

		const svg = window.btoa(`
		<svg fill="#31302f" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">

		<circle cx="120" cy="120" opacity=".3" r="120" />
		<circle cx="120" cy="120" opacity=".8" r="100" />
		</svg>`);

		const renderer = {
		render: ({ count, position }) =>

			new google.maps.Marker({
				label: {
					text: String(count),
					color: "#f7f4ed",
					fontSize: "13px",
				 },
				icon: {
						url: `data:image/svg+xml;base64,${svg}`,
						scaledSize: new google.maps.Size(45, 45),
					},
				position,
				// adjust zIndex to be above other markers
				zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
			})

		};
		//const algorithm = new markerClusterer.SuperClusterAlgorithm({ maxZoom: 14 })
		new markerClusterer.MarkerClusterer({ 
			markers,
			map,
			renderer 
		});

    map.fitBounds(bounds);
    
    popupContentContainer.addEventListener('click', function(){

			let url = popupContentContainer.getAttribute('data-url');
			window.open(url, "_blank");

    });

    popupClose.addEventListener('click', function(e){
        if(e && e.stopPropagation) e.stopPropagation();
        popup.hide();
        
    });

    popupNext.addEventListener('click', function(e){
        if(e && e.stopPropagation) e.stopPropagation();
        let activeSlide = document.querySelector('.map-popup-slide[data-active="true"]');
        let nextSlide = activeSlide.nextElementSibling;

        if(!nextSlide){
            nextSlide = activeSlide.parentElement.firstElementChild;
        }

        nextSlide.setAttribute('data-active','true');
        activeSlide.setAttribute('data-active','false');
    });

    popupPrev.addEventListener('click', function(e){
        if(e && e.stopPropagation) e.stopPropagation();
        let activeSlide = document.querySelector('.map-popup-slide[data-active="true"]');
        let nextSlide = activeSlide.previousElementSibling;

        if(!nextSlide){
            nextSlide = activeSlide.parentElement.lastElementChild;
        }

        nextSlide.setAttribute('data-active','true');
        activeSlide.setAttribute('data-active','false');
    });
    
    

    class Popup extends google.maps.OverlayView {
      position;
      containerDiv;
      constructor(position, content) {
        super();
        this.position = position;
        content.classList.add("popup-bubble");
  
        // This zero-height div is positioned at the bottom of the bubble.
        const bubbleAnchor = document.createElement("div");
  
        bubbleAnchor.classList.add("popup-bubble-anchor");
        bubbleAnchor.appendChild(content);
        // This zero-height div is positioned at the bottom of the tip.
        this.containerDiv = document.createElement("div");
        this.containerDiv.classList.add("popup-container");
        this.containerDiv.appendChild(bubbleAnchor);
        // Optionally stop clicks, etc., from bubbling up to the map.
        Popup.preventMapHitsAndGesturesFrom(this.containerDiv);

      }
      /** Called when the popup is added to the map. */
      onAdd() {
        this.getPanes().floatPane.appendChild(this.containerDiv);
       
      }
      /** Called when the popup is removed from the map. */
      onRemove() {
        if (this.containerDiv.parentElement) {
          this.containerDiv.parentElement.removeChild(this.containerDiv);
        }
      }
        hide() {
            if (this.containerDiv) {
                this.containerDiv.style.visibility = "hidden";
            }
        }
        show() {
            if (this.containerDiv) {
                this.containerDiv.style.visibility = "visible";
            }
        }
      
    
        fitInView(){
     
            // Reset the popup so it appears above the marker
            popupContentContainer.style.transform = 'translate(-50%, calc(-100% - 47px))';

            let popupRect = popupContentContainer.getBoundingClientRect();
            let mapRect = document.getElementById("map").getBoundingClientRect();

            let top = popupRect.top - mapRect.top;
            let left = popupRect.left - mapRect.left;
            let right = popupRect.right - mapRect.right;
            let offsetX = 0;
            let offsetY = 'calc(-100% - 47px)';

            if(left < 0){
                offsetX = Math.abs(left) + 12;
            }else if(right > 0){
                offsetX = -right - 12;
            }

            // if top of the popup is outside the map show the popup below marker
            if(top < 0){
                offsetY = 'calc(0% + 12px)';
            }

            popupContentContainer.style.transform = `translate(calc(-50% + ${offsetX}px), ${offsetY})`;
            
        }
      /** Called each frame when the popup needs to draw itself. */
      draw() {
        const divPosition = this.getProjection().fromLatLngToDivPixel(
          this.position
        );
        // Hide the popup when it is far out of view.
        const display =
          Math.abs(divPosition.x) < 4000 && Math.abs(divPosition.y) < 4000
            ? "block"
            : "none";
        
      
        if (display === "block") {
          this.containerDiv.style.left = divPosition.x + "px";
          this.containerDiv.style.top = divPosition.y + "px";
        }
  
        if (this.containerDiv.style.display !== display) {
          this.containerDiv.style.display = display;
        }
      }
    }

    popup = new Popup(
        new google.maps.LatLng({lat: 56.962033, lng: 24.122884}),
        popupContentContainer
    );
    popup.setMap(map);
    
  }
  
  window.initMap = initMap;
