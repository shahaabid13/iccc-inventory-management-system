import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, map } from 'rxjs';
import { InventoryItem, InventoryItemPayload } from '../models/inventory-item';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  getByAgency(userAgency: string) {
    throw new Error('Method not implemented.');
  }
  private apiUrl = 'http://localhost:8080/api/devices';

  constructor(private http: HttpClient) {}

  getAll(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(this.apiUrl).pipe(
      map(devices => devices.map(device => this.transformDevice(device))),
      catchError((error) => {
        console.error('Failed to load devices:', error);
        return of([]);
      })
    );
  }

  getById(id: string | number): Observable<InventoryItem | undefined> {
    return this.http.get<InventoryItem>(`${this.apiUrl}/${id}`).pipe(
      map(device => this.transformDevice(device)),
      catchError((error) => {
        console.error(`Failed to fetch device ${id}:`, error);
        return of(undefined);
      })
    );
  }

 create(payload: InventoryItemPayload): Observable<InventoryItem> {
  const backendPayload = this.transformToBackendFormat(payload);
  return this.http.post<InventoryItem>(this.apiUrl, backendPayload).pipe(
    map(device => this.transformDevice(device)),
    catchError((error) => {
      console.error('Failed to create device:', error);
      throw error;
    })
  );
}

 update(id: string | number, patch: Partial<InventoryItem>): Observable<InventoryItem> {
  const backendPayload = this.transformToBackendFormat(patch);
  return this.http.put<InventoryItem>(`${this.apiUrl}/${id}`, backendPayload).pipe(
    map(device => this.transformDevice(device)),
    catchError((error) => {
      console.error(`Failed to update device ${id}:`, error);
      throw error;
    })
  );
}

  delete(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => {
        console.error(`Failed to delete device ${id}:`, error);
        throw error;
      })
    );
  }

 private transformDevice(backendDevice: any): InventoryItem {
  return {
    id: backendDevice.id,
    serialNumber: backendDevice.serialNumber,
    deviceType: backendDevice.deviceType,
    poles: backendDevice.poles,
    ecbPresent: backendDevice.ecbPresent,
    placeholder: backendDevice.placeholder,
    latitude: backendDevice.latitude,
    longitude: backendDevice.longitude,
    status: backendDevice.status,
    locationName: backendDevice.locationName,
    approachRoad: backendDevice.approachRoad,

    // Frontend compatibility fields
    name: backendDevice.locationName,
    location: backendDevice.locationName,
    quantity: 1,
    description: '' // Default empty description
  };
}

private transformToBackendFormat(frontendDevice: any): any {
  return {
    serialNumber: frontendDevice.serialNumber,
    deviceType: frontendDevice.deviceType,
    poles: frontendDevice.poles,
    ecbPresent: frontendDevice.ecbPresent,
    placeholder: frontendDevice.placeholder,
    latitude: frontendDevice.latitude,
    longitude: frontendDevice.longitude,
    status: frontendDevice.status,
    locationName: frontendDevice.locationName || frontendDevice.location || frontendDevice.name,
    approachRoad: frontendDevice.approachRoad
  };
}

}
