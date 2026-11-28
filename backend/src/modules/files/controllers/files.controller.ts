import { Controller } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { contract, type RouteInput, type RouteOutput } from '@app/contracts';
import { Contract, Input } from '../../../common/contract';
import { CompleteFileUploadCommand, CreateFileUploadCommand, DeleteFileCommand } from '../commands';
import { GetFileDownloadUrlQuery, ListFilesQuery } from '../queries';

const c = contract.files;

@Controller()
export class FilesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Contract(c.createUpload)
  createUpload(
    @Input() { body }: RouteInput<typeof c.createUpload>,
  ): Promise<RouteOutput<typeof c.createUpload>> {
    return this.commandBus.execute(new CreateFileUploadCommand(body));
  }

  @Contract(c.completeUpload)
  completeUpload(
    @Input() { params }: RouteInput<typeof c.completeUpload>,
  ): Promise<RouteOutput<typeof c.completeUpload>> {
    return this.commandBus.execute(new CompleteFileUploadCommand(params.id));
  }

  @Contract(c.list)
  list(): Promise<RouteOutput<typeof c.list>> {
    return this.queryBus.execute(new ListFilesQuery());
  }

  @Contract(c.getDownloadUrl)
  getDownloadUrl(
    @Input() { params }: RouteInput<typeof c.getDownloadUrl>,
  ): Promise<RouteOutput<typeof c.getDownloadUrl>> {
    return this.queryBus.execute(new GetFileDownloadUrlQuery(params.id));
  }

  @Contract(c.remove)
  remove(@Input() { params }: RouteInput<typeof c.remove>): Promise<RouteOutput<typeof c.remove>> {
    return this.commandBus.execute(new DeleteFileCommand(params.id));
  }
}
