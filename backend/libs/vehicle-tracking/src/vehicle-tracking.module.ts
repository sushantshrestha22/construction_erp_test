import { Module } from '@nestjs/common';
import { VehicleTrackingService } from './vehicle-tracking.service';

@Module({
  providers: [VehicleTrackingService],
  exports: [VehicleTrackingService],
})
export class VehicleTrackingModule {}
