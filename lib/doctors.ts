export interface Doctor {
    id: string;
    name: string;
    specialty: string;
    distance: string;
    rating: number;
    mapQuery: string;
    coords: {
        lat: number;
        lng: number;
    };
}

export const staticDoctors: Doctor[] = [
    {
        id: "1",
        name: "Dr. Sarah Chen",
        specialty: "Surgical Oncologist",
        distance: "1.2 km",
        rating: 4.9,
        mapQuery: "Dr. Sarah Chen Surgical Oncologist",
        coords: {
            lat: 47.6062,
            lng: -122.3321,
        },
    },
    {
        id: "2",
        name: "Dr. James Miller",
        specialty: "Breast Specialist",
        distance: "3.5 km",
        rating: 4.7,
        mapQuery: "Dr. James Miller Breast Specialist",
        coords: {
            lat: 47.6205,
            lng: -122.3493,
        },
    },
    {
        id: "3",
        name: "City Memorial Hospital",
        specialty: "Comprehensive Cancer Center",
        distance: "5.0 km",
        rating: 4.8,
        mapQuery: "City Memorial Hospital Comprehensive Cancer Center",
        coords: {
            lat: 47.6067,
            lng: -122.3331,
        },
    }
];
