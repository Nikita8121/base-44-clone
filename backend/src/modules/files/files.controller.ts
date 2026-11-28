import { Controller } from '@nestjs/common';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { Contract, Input } from '../../common/contract';
import { FilesService } from './files.service';

const c = contract.files;

@Controller()
export class FilesController {
  constructor(private readonly files: FilesService) {}

  @Contract(c.createUpload)
  createUpload(
    @Input() { body }: RouteInput<typeof c.createUpload>,
  ): Promise<RouteOutput<typeof c.createUpload>> {
    return this.files.createUpload(body);
  }

  @Contract(c.completeUpload)
  completeUpload(
    @Input() { params }: RouteInput<typeof c.completeUpload>,
  ): Promise<RouteOutput<typeof c.completeUpload>> {
    return this.files.completeUpload(params.id);
  }

  @Contract(c.list)
  list(): Promise<RouteOutput<typeof c.list>> {
    return this.files.list();
  }

  @Contract(c.getDownloadUrl)
  getDownloadUrl(
    @Input() { params }: RouteInput<typeof c.getDownloadUrl>,
  ): Promise<RouteOutput<typeof c.getDownloadUrl>> {
    return this.files.getDownloadUrl(params.id);
  }

  @Contract(c.remove)
  remove(@Input() { params }: RouteInput<typeof c.remove>): Promise<RouteOutput<typeof c.remove>> {
    return this.files.remove(params.id);
  }
}
