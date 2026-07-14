from fastapi import APIRouter, Depends

from app.auth import get_current_agent
from app.models import MlPredictRequest, MlPredictResponse, MlSchemaResponse, MlTestSetResponse
from app.scoring import ml_model

router = APIRouter(prefix="/api/ml", tags=["ml"])


@router.get(
    "/schema",
    response_model=MlSchemaResponse,
    summary="Credit model input schema",
    description=(
        "The ~41 binary practice indicators the Farmer Credit Category model "
        "expects, grouped by pillar, with a sample/placeholder value for each — "
        "drives the on-demand 'Try It' form."
    ),
)
def schema(agent=Depends(get_current_agent)):
    return {"pillars": ml_model.get_schema()}


@router.post(
    "/predict",
    response_model=MlPredictResponse,
    summary="Run the credit model on demand",
    description=(
        "Runs the ONNX LightGBM Farmer Credit Category model on a caller-supplied "
        "set of indicator values, returning the predicted category (Poor/Average/"
        "Best), per-class probabilities, and a reliability note based on how many "
        "of the model's 6 input pillars have data."
    ),
)
def predict(body: MlPredictRequest, agent=Depends(get_current_agent)):
    return ml_model.predict(body.fields)


@router.get(
    "/testset",
    response_model=MlTestSetResponse,
    summary="Credit model performance on its synthetic test set",
    description=(
        "The model's predictions against its own held-out synthetic test set "
        "(300 rows), precomputed once at startup: overall accuracy, confusion "
        "matrix, class distributions, and the full per-row breakdown — a snapshot "
        "of the model's current state, not live farmer data."
    ),
)
def testset(agent=Depends(get_current_agent)):
    return ml_model.TEST_SET_RESULT
