    //  এখানে আমরা setPolygonPath useForm থেকে সরাসরি ডেটা সেট করছি।
    const { data, setData, post } = useForm({
        name: '',
        coordinates: JSON.stringify("[]"),
    });

// মানচিত্র রেফারেন্স এবং নির্বাচিত বহুভুজের জন্য স্টেট
    const mapRef = useRef<HTMLDivElement>(null);
    const [selectedPolygon, setSelectedPolygon] =
    useState<google.maps.Polygon | null>(null);

   useEffect(() => {
        const initMap = () => {
            if (!mapRef.current || !window.google) return;

            const gMap = new window.google.maps.Map(mapRef.current, {
                zoom: 12,
                center: { lat: 23.8103, lng: 90.4125 },
            });

            const manager = new window.google.maps.drawing.DrawingManager({
                drawingMode: window.google.maps.drawing.OverlayType.POLYGON,
                drawingControl: true,
                drawingControlOptions: {
                    position: window.google.maps.ControlPosition.TOP_CENTER,
                    drawingModes: [
                        window.google.maps.drawing.OverlayType.POLYGON,
                    ],
                },
                polygonOptions: {
                    editable: true,
                    draggable: true,
                    fillColor: '#FF0000',
                    fillOpacity: 0.3,
                    strokeWeight: 2,
                },
            });

            manager.setMap(gMap);

            // polygon complete event
            window.google.maps.event.addListener(
                manager,
                'polygoncomplete',
                (polygon: google.maps.Polygon) => {
                    if (selectedPolygon) selectedPolygon.setMap(null);
                    setSelectedPolygon(polygon);

                    const path = polygon
                        .getPath()
                        .getArray()
                        .map((latlng) => ({
                            lat: latlng.lat(),
                            lng: latlng.lng(),
                        }));

                    setData('coordinates', JSON.stringify(path));
                },
            );
        };

        if (!window.google) {
            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=drawing`;
            script.async = true;
            script.defer = true;
            script.onload = initMap;
            document.head.appendChild(script);
        } else {
            initMap();
        }
    }, []);



    <div ref={mapRef} className="h-[300px] w-[600px] border"></div> // মানচিত্রের জন্য একটি রেফারেন্স ডিভ