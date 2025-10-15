import logging
import traceback

from fastapi import (
    HTTPException,
    status,
)


logger = logging.getLogger(__name__)


def handle_error(error: Exception) -> HTTPException:
    logger.error(f'Error: {error}')
    logger.error(traceback.format_exc())
    return HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail=str(error),
    )
